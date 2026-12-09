import Visitor from '../models/Visitor.js';
import PageView from '../models/PageView.js';
import Product from '../models/Product.js';
import Inquiry from '../models/Inquiry.js';
import {
  isBotUserAgent,
  detectDeviceCategory,
  classifyTrafficSource,
  createVisitorHash,
  getDateRange
} from '../services/analyticsService.js';

export const trackPageView = async (req, res, next) => {
  try {
    const userAgent = req.headers['user-agent'] || '';
    if (isBotUserAgent(userAgent)) {
      return res.json({ success: true, tracked: false, reason: 'filtered_bot' });
    }

    const rawPath = String(req.body.path || '/').split('?')[0].slice(0, 300);
    if (rawPath.startsWith('/admin')) {
      return res.json({ success: true, tracked: false, reason: 'admin_excluded' });
    }

    const visitorToken = String(req.body.visitorToken || '').slice(0, 128);
    const sessionId = String(req.body.sessionId || visitorToken || 'default-session').slice(0, 128);
    const language = ['en', 'fr', 'zh'].includes(req.body.language) ? req.body.language : 'en';
    const pageTitle = String(req.body.pageTitle || '').slice(0, 200);
    const referrer = String(req.body.referrer || '');
    const clientHost = req.headers.host || '';

    const visitorHash = createVisitorHash({
      ip: req.ip || '',
      userAgent,
      visitorToken
    });

    const dedupeSince = new Date(Date.now() - 30 * 1000);
    const recentDuplicate = await PageView.findOne({
      visitorHash,
      sessionId,
      path: rawPath,
      viewedAt: { $gte: dedupeSince }
    })
      .select('_id')
      .lean();

    if (recentDuplicate) {
      return res.json({ success: true, tracked: false, reason: 'deduplicated' });
    }

    const deviceCategory = detectDeviceCategory(userAgent);
    const { referrerHost, trafficSource } = classifyTrafficSource(referrer, clientHost);

    let productDoc = null;
    if (req.body.productId && /^[0-9a-fA-F]{24}$/.test(String(req.body.productId))) {
      productDoc = await Product.findOne({ _id: req.body.productId, status: 'active' }).select('_id');
    } else if (req.body.productSlug) {
      productDoc = await Product.findOne({
        slug: String(req.body.productSlug).toLowerCase(),
        status: 'active'
      }).select('_id');
    }

    const existingSessionView = await PageView.findOne({ visitorHash, sessionId }).select('_id').lean();
    const isNewSession = !existingSessionView;

    let visitor = await Visitor.findOne({ visitorHash });
    if (!visitor) {
      visitor = await Visitor.create({
        visitorHash,
        firstSeenAt: new Date(),
        lastSeenAt: new Date(),
        visitCount: 1,
        totalPageViews: 1,
        deviceCategory,
        trafficSource
      });
    } else {
      visitor.lastSeenAt = new Date();
      visitor.totalPageViews += 1;
      if (isNewSession) {
        visitor.visitCount += 1;
      }
      visitor.deviceCategory = deviceCategory;
      await visitor.save();
    }

    await PageView.create({
      visitor: visitor._id,
      visitorHash,
      sessionId,
      path: rawPath,
      pageTitle,
      language,
      product: productDoc ? productDoc._id : null,
      referrerHost,
      trafficSource,
      deviceCategory,
      viewedAt: new Date()
    });

    if (productDoc) {
      await Product.updateOne({ _id: productDoc._id }, { $inc: { viewCount: 1 } });
    }

    return res.json({ success: true, tracked: true });
  } catch (err) {
    return next(err);
  }
};

export const getAnalyticsOverview = async (req, res, next) => {
  try {
    const { startDate, endDate, dateFormat, rangeKey } = getDateRange(req.query.range);

    const [
      pageViewsCount,
      sessionAgg,
      uniqueVisitorAgg,
      totalProducts,
      activeProducts,
      lowStockProducts,
      outOfStockProducts,
      totalInquiries,
      newInquiries,
      trendAgg,
      topPagesAgg,
      topProductsRangeAgg,
      recentInquiries,
      recentProducts
    ] = await Promise.all([
      PageView.countDocuments({ viewedAt: { $gte: startDate, $lte: endDate } }),
      PageView.aggregate([
        { $match: { viewedAt: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: { visitorHash: '$visitorHash', sessionId: '$sessionId' } } },
        { $count: 'count' }
      ]),
      PageView.aggregate([
        { $match: { viewedAt: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: '$visitorHash' } },
        { $count: 'count' }
      ]),
      Product.countDocuments(),
      Product.countDocuments({ status: 'active' }),
      Product.countDocuments({ stockStatus: 'low_stock' }),
      Product.countDocuments({ stockStatus: 'out_of_stock' }),
      Inquiry.countDocuments(),
      Inquiry.countDocuments({ status: 'new' }),
      PageView.aggregate([
        { $match: { viewedAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: { $dateToString: { format: dateFormat, date: '$viewedAt' } },
            pageViews: { $sum: 1 },
            uniqueVisitorsSet: { $addToSet: '$visitorHash' },
            sessionsSet: { $addToSet: { $concat: ['$visitorHash', ':', '$sessionId'] } }
          }
        },
        {
          $project: {
            _id: 0,
            period: '$_id',
            pageViews: 1,
            uniqueVisitors: { $size: '$uniqueVisitorsSet' },
            visitors: { $size: '$sessionsSet' }
          }
        },
        { $sort: { period: 1 } }
      ]),
      PageView.aggregate([
        { $match: { viewedAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: '$path',
            views: { $sum: 1 },
            uniqueVisitorsSet: { $addToSet: '$visitorHash' }
          }
        },
        {
          $project: {
            _id: 0,
            path: '$_id',
            views: 1,
            uniqueVisitors: { $size: '$uniqueVisitorsSet' }
          }
        },
        { $sort: { views: -1 } },
        { $limit: 8 }
      ]),
      PageView.aggregate([
        { $match: { viewedAt: { $gte: startDate, $lte: endDate }, product: { $ne: null } } },
        { $group: { _id: '$product', rangeViews: { $sum: 1 } } },
        { $sort: { rangeViews: -1 } },
        { $limit: 6 },
        {
          $lookup: {
            from: 'products',
            localField: '_id',
            foreignField: '_id',
            as: 'productDoc'
          }
        },
        { $unwind: '$productDoc' },
        {
          $project: {
            _id: 0,
            productId: '$_id',
            sku: '$productDoc.sku',
            slug: '$productDoc.slug',
            name: '$productDoc.translations.en.name',
            viewCount: '$productDoc.viewCount',
            rangeViews: 1
          }
        }
      ]),
      Inquiry.find()
        .populate('product', 'sku translations')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Product.find()
        .populate('category', 'translations')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean()
    ]);

    return res.json({
      success: true,
      range: rangeKey,
      stats: {
        totalVisitors: sessionAgg[0]?.count || 0,
        uniqueVisitors: uniqueVisitorAgg[0]?.count || 0,
        totalPageViews: pageViewsCount,
        totalProducts,
        activeProducts,
        lowStockProducts,
        outOfStockProducts,
        totalInquiries,
        newInquiries
      },
      visitorsTrend: trendAgg,
      topPages: topPagesAgg,
      mostViewedProducts: topProductsRangeAgg,
      recentInquiries,
      recentProducts
    });
  } catch (err) {
    return next(err);
  }
};

export const getVisitorAnalytics = async (req, res, next) => {
  try {
    const { startDate, endDate, dateFormat, rangeKey } = getDateRange(req.query.range);

    const [
      dailyAgg,
      weeklyAgg,
      monthlyAgg,
      trafficSources,
      deviceCategories,
      languageBreakdown,
      topPages,
      totals
    ] = await Promise.all([
      PageView.aggregate([
        { $match: { viewedAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: { $dateToString: { format: dateFormat, date: '$viewedAt' } },
            pageViews: { $sum: 1 },
            visitorsSet: { $addToSet: { $concat: ['$visitorHash', ':', '$sessionId'] } },
            uniqueSet: { $addToSet: '$visitorHash' }
          }
        },
        {
          $project: {
            _id: 0,
            period: '$_id',
            pageViews: 1,
            visitors: { $size: '$visitorsSet' },
            uniqueVisitors: { $size: '$uniqueSet' }
          }
        },
        { $sort: { period: 1 } }
      ]),
      PageView.aggregate([
        { $match: { viewedAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-W%V', date: '$viewedAt' } },
            pageViews: { $sum: 1 },
            visitorsSet: { $addToSet: { $concat: ['$visitorHash', ':', '$sessionId'] } },
            uniqueSet: { $addToSet: '$visitorHash' }
          }
        },
        {
          $project: {
            _id: 0,
            period: '$_id',
            pageViews: 1,
            visitors: { $size: '$visitorsSet' },
            uniqueVisitors: { $size: '$uniqueSet' }
          }
        },
        { $sort: { period: 1 } }
      ]),
      PageView.aggregate([
        { $match: { viewedAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$viewedAt' } },
            pageViews: { $sum: 1 },
            visitorsSet: { $addToSet: { $concat: ['$visitorHash', ':', '$sessionId'] } },
            uniqueSet: { $addToSet: '$visitorHash' }
          }
        },
        {
          $project: {
            _id: 0,
            period: '$_id',
            pageViews: 1,
            visitors: { $size: '$visitorsSet' },
            uniqueVisitors: { $size: '$uniqueSet' }
          }
        },
        { $sort: { period: 1 } }
      ]),
      PageView.aggregate([
        { $match: { viewedAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: '$trafficSource',
            count: { $sum: 1 }
          }
        },
        { $project: { _id: 0, source: '$_id', count: 1 } },
        { $sort: { count: -1 } }
      ]),
      PageView.aggregate([
        { $match: { viewedAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: '$deviceCategory',
            count: { $sum: 1 },
            uniqueSet: { $addToSet: '$visitorHash' }
          }
        },
        {
          $project: {
            _id: 0,
            device: '$_id',
            views: 1,
            count: '$count',
            uniqueVisitors: { $size: '$uniqueSet' }
          }
        },
        { $sort: { count: -1 } }
      ]),
      PageView.aggregate([
        { $match: { viewedAt: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: '$language', count: { $sum: 1 } } },
        { $project: { _id: 0, language: '$_id', count: 1 } },
        { $sort: { count: -1 } }
      ]),
      PageView.aggregate([
        { $match: { viewedAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: '$path',
            views: { $sum: 1 },
            uniqueSet: { $addToSet: '$visitorHash' }
          }
        },
        {
          $project: {
            _id: 0,
            path: '$_id',
            views: 1,
            uniqueVisitors: { $size: '$uniqueSet' }
          }
        },
        { $sort: { views: -1 } },
        { $limit: 12 }
      ]),
      PageView.aggregate([
        { $match: { viewedAt: { $gte: startDate, $lte: endDate } } },
        {
          $group: {
            _id: null,
            totalPageViews: { $sum: 1 },
            sessionsSet: { $addToSet: { $concat: ['$visitorHash', ':', '$sessionId'] } },
            uniqueSet: { $addToSet: '$visitorHash' }
          }
        },
        {
          $project: {
            _id: 0,
            totalPageViews: 1,
            totalVisitors: { $size: '$sessionsSet' },
            uniqueVisitors: { $size: '$uniqueSet' }
          }
        }
      ])
    ]);

    return res.json({
      success: true,
      range: rangeKey,
      summary: totals[0] || { totalPageViews: 0, totalVisitors: 0, uniqueVisitors: 0 },
      daily: dailyAgg,
      weekly: weeklyAgg,
      monthly: monthlyAgg,
      trafficSources,
      deviceCategories,
      languageBreakdown,
      topPages
    });
  } catch (err) {
    return next(err);
  }
};

export const getProductAnalytics = async (req, res, next) => {
  try {
    const { startDate, endDate, rangeKey } = getDateRange(req.query.range);

    const [rangeTopProducts, overallTopProducts] = await Promise.all([
      PageView.aggregate([
        { $match: { viewedAt: { $gte: startDate, $lte: endDate }, product: { $ne: null } } },
        {
          $group: {
            _id: '$product',
            rangeViews: { $sum: 1 },
            uniqueSet: { $addToSet: '$visitorHash' }
          }
        },
        { $sort: { rangeViews: -1 } },
        { $limit: 15 },
        {
          $lookup: {
            from: 'products',
            localField: '_id',
            foreignField: '_id',
            as: 'productDoc'
          }
        },
        { $unwind: '$productDoc' },
        {
          $project: {
            _id: 0,
            productId: '$_id',
            sku: '$productDoc.sku',
            slug: '$productDoc.slug',
            name: '$productDoc.translations.en.name',
            stockStatus: '$productDoc.stockStatus',
            rangeViews: 1,
            uniqueViewers: { $size: '$uniqueSet' },
            totalViews: '$productDoc.viewCount'
          }
        }
      ]),
      Product.find({ status: 'active' })
        .select('sku slug translations.en.name viewCount stockStatus')
        .sort({ viewCount: -1 })
        .limit(10)
        .lean()
    ]);

    return res.json({
      success: true,
      range: rangeKey,
      rangeTopProducts,
      overallTopProducts
    });
  } catch (err) {
    return next(err);
  }
};
