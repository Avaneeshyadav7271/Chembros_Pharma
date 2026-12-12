import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Info, Search, SlidersHorizontal, X } from 'lucide-react';
import api from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { useLocalizedPath } from '../../hooks/useLocalizedPath.js';
import { getLocalizedValue } from '../../utils/formatters.js';
import SeoHead from '../../components/common/SeoHead.jsx';
import ProductCard from '../../components/public/ProductCard.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import CtaBanner from '../../components/public/CtaBanner.jsx';
import { DEMO_PRODUCTS } from '../../data/demoProducts.js';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const filterAndSortDemoProducts = ({ search, category, stockStatus, letter, sort }) => {
  let list = [...DEMO_PRODUCTS];

  if (category) {
    list = list.filter((p) => p.category?.slug === category || p.category?._id === category);
  }
  if (stockStatus) {
    list = list.filter((p) => p.stockStatus === stockStatus);
  }
  if (letter) {
    const pattern = new RegExp(`^(?:\\d+(?:\\(\\d+\\))?-)?${letter}`, 'i');
    list = list.filter((p) => pattern.test(p.translations?.en?.name || ''));
  }
  if (search) {
    const q = search.toLowerCase();
    list = list.filter(
      (p) =>
        (p.sku || '').toLowerCase().includes(q) ||
        (p.casNumber || '').toLowerCase().includes(q) ||
        (p.molecularFormula || '').toLowerCase().includes(q) ||
        (p.translations?.en?.name || '').toLowerCase().includes(q) ||
        (p.translations?.fr?.name || '').toLowerCase().includes(q) ||
        (p.translations?.zh?.name || '').toLowerCase().includes(q) ||
        (p.translations?.en?.shortDescription || '').toLowerCase().includes(q)
    );
  }

  if (sort === 'name_asc') {
    list.sort((a, b) => (a.translations?.en?.name || '').localeCompare(b.translations?.en?.name || ''));
  } else if (sort === 'name_desc') {
    list.sort((a, b) => (b.translations?.en?.name || '').localeCompare(a.translations?.en?.name || ''));
  } else if (sort === 'availability') {
    const rank = { in_stock: 0, low_stock: 1, out_of_stock: 2 };
    list.sort((a, b) => (rank[a.stockStatus] ?? 3) - (rank[b.stockStatus] ?? 3));
  }

  return list;
};

const ProductsPage = () => {
  const { t } = useTranslation();
  const { categories } = useSite();
  const { currentLang, buildPath } = useLocalizedPath();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [usingDemoCatalog, setUsingDemoCatalog] = useState(false);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const stockStatus = searchParams.get('stockStatus') || '';
  const letter = searchParams.get('letter') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1);

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const { data } = await api.get('/products', {
        params: {
          search: search || undefined,
          category: category || undefined,
          stockStatus: stockStatus || undefined,
          letter: letter || undefined,
          sort,
          page,
          limit: 12
        }
      });

      const dbProducts = data.products || [];
      const dbTotal = data.pagination?.total ?? 0;

      if (dbTotal > 0) {
        setUsingDemoCatalog(false);
        setProducts(dbProducts);
        setPagination(data.pagination || { total: dbTotal, page: 1, pages: 1 });
        return;
      }

      let catalogIsEmpty = !(search || category || stockStatus || letter);
      if (!catalogIsEmpty) {
        const probe = await api.get('/products', { params: { limit: 1 } });
        catalogIsEmpty = (probe.data?.pagination?.total ?? 0) === 0;
      }

      if (catalogIsEmpty) {
        const demoList = filterAndSortDemoProducts({ search, category, stockStatus, letter, sort });
        setUsingDemoCatalog(true);
        setProducts(demoList);
        setPagination({ total: demoList.length, page: 1, pages: 1 });
      } else {
        setUsingDemoCatalog(false);
        setProducts([]);
        setPagination({ total: 0, page: 1, pages: 1 });
      }
    } catch (err) {
      setUsingDemoCatalog(false);
      setProducts([]);
      setPagination({ total: 0, page: 1, pages: 1 });
      setApiError(
        err.response?.data?.message ||
          t('products.loadError', {
            defaultValue: 'Unable to load products right now. Please try again shortly.'
          })
      );
    } finally {
      setLoading(false);
    }
  }, [search, category, stockStatus, letter, sort, page, t]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const categoryOptions = useMemo(() => {
    if (categories.length > 0) return categories;
    if (!usingDemoCatalog) return [];
    const seen = new Map();
    for (const item of DEMO_PRODUCTS) {
      if (item.category && !seen.has(item.category.slug)) {
        seen.set(item.category.slug, item.category);
      }
    }
    return Array.from(seen.values());
  }, [categories, usingDemoCatalog]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('search', searchInput.trim());
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const hasFilters = Boolean(search || category || stockStatus || letter || sort !== 'newest');
  const conjugateCards = t('products.conjugates.items', { returnObjects: true }) || [];

  return (
    <>
      <SeoHead title={t('products.title')} description={t('products.subtitle')} />

      <section className="bg-[#1F2430] py-12 text-white">
        <div className="container-corporate">
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{t('products.title')}</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#D0D5DD]">{t('products.subtitle')}</p>
        </div>
      </section>

      <section className="border-b border-[#E4E7EC] bg-[#F4F5F7] py-4">
        <div className="container-corporate">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-2 text-xs font-semibold uppercase tracking-wide text-[#1F2430]">
              {t('products.alphaFilter')}:
            </span>
            <button
              type="button"
              onClick={() => updateParam('letter', '')}
              className={`min-h-[32px] rounded border px-2.5 py-1 text-xs font-semibold transition-colors sm:min-h-[28px] sm:px-2 ${
                !letter
                  ? 'border-[#D7262E] bg-[#D7262E] text-white'
                  : 'border-[#E4E7EC] bg-white text-[#1F2430] hover:border-[#D7262E] hover:text-[#D7262E]'
              }`}
            >
              {t('products.allLetters')}
            </button>
            {ALPHABET.map((char) => (
              <button
                key={char}
                type="button"
                onClick={() => updateParam('letter', letter === char ? '' : char)}
                className={`min-h-[32px] min-w-[32px] rounded border px-1.5 py-1 text-xs font-semibold transition-colors sm:min-h-[28px] sm:min-w-[28px] ${
                  letter === char
                    ? 'border-[#D7262E] bg-[#D7262E] text-white'
                    : 'border-[#E4E7EC] bg-white text-[#1F2430] hover:border-[#D7262E] hover:text-[#D7262E]'
                }`}
              >
                {char}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-10">
        <div className="container-corporate">
          {/* Search and Filter Controls */}
          <div className="card-corporate mb-6 p-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
              <form onSubmit={handleSearchSubmit} className="flex sm:col-span-2 lg:col-span-5">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={t('products.searchPlaceholder')}
                  className="input-corporate min-w-0 rounded-r-none border-r-0"
                />
                <button type="submit" aria-label={t('nav.searchButton')} className="btn-primary shrink-0 rounded-l-none px-4">
                  <Search className="h-4 w-4" />
                </button>
              </form>

              <div className="sm:col-span-2 lg:col-span-3">
                <select
                  value={category}
                  onChange={(e) => updateParam('category', e.target.value)}
                  className="input-corporate"
                  aria-label={t('products.category')}
                >
                  <option value="">{t('products.allCategories')}</option>
                  {categoryOptions.map((cat) => (
                    <option key={cat._id || cat.slug} value={cat.slug}>
                      {getLocalizedValue(cat.translations, currentLang, 'name')}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <select
                  value={stockStatus}
                  onChange={(e) => updateParam('stockStatus', e.target.value)}
                  className="input-corporate"
                  aria-label={t('products.availability')}
                >
                  <option value="">{t('products.allAvailability')}</option>
                  <option value="in_stock">{t('products.stock.in_stock')}</option>
                  <option value="low_stock">{t('products.stock.low_stock')}</option>
                  <option value="out_of_stock">{t('products.stock.out_of_stock')}</option>
                </select>
              </div>

              <div className="lg:col-span-2">
                <select
                  value={sort}
                  onChange={(e) => updateParam('sort', e.target.value)}
                  className="input-corporate"
                  aria-label={t('products.sortLabel')}
                >
                  <option value="newest">{t('products.sortNewest')}</option>
                  <option value="name_asc">{t('products.sortNameAsc')}</option>
                  <option value="name_desc">{t('products.sortNameDesc')}</option>
                  <option value="availability">{t('products.sortAvailability')}</option>
                </select>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E7EC] pt-3 text-xs text-[#5B6270]">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#D7262E]" />
                <span>
                  {t('products.showingCount', { count: products.length, total: pagination.total || 0 })}
                </span>
              </div>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 font-semibold text-[#D7262E] hover:text-[#1F2430]"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>{t('common.clearFilters')}</span>
                </button>
              )}
            </div>
          </div>

          {/* Research Use Disclaimer */}
          <div className="mb-8 flex items-start gap-2.5 rounded border border-[#E4E7EC] bg-[#F4F5F7] px-4 py-3 text-xs text-[#5B6270]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D7262E]" />
            <p>{t('products.disclaimer')}</p>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : apiError ? (
            <div className="card-corporate border-red-200 bg-red-50/40 px-4 py-12 text-center">
              <h2 className="font-display text-lg font-semibold text-[#1F2430]">
                {t('products.errorTitle', { defaultValue: 'Catalog Temporarily Unavailable' })}
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-red-700">{apiError}</p>
              <div className="mt-5 flex justify-center gap-3">
                <button type="button" onClick={fetchProducts} className="btn-primary">
                  {t('common.retry', { defaultValue: 'Retry' })}
                </button>
              </div>
            </div>
          ) : products.length === 0 ? (
            <div className="card-corporate px-4 py-14 text-center">
              <h2 className="font-display text-lg font-semibold text-[#1F2430]">{t('products.noResultsTitle')}</h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-[#5B6270]">{t('products.noResultsDesc')}</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {hasFilters && (
                  <button type="button" onClick={clearFilters} className="btn-outline">
                    {t('common.clearFilters')}
                  </button>
                )}
                <Link to={buildPath('/request-quote')} className="btn-primary">
                  {t('products.requestCustom')}
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
              <Pagination
                page={pagination.page}
                pages={pagination.pages}
                onPageChange={(nextPage) => updateParam('page', String(nextPage))}
              />
            </>
          )}
        </div>
      </section>

      {/* Custom Dye-Drug Conjugates Highlight (Profile p. 16) */}
      <section className="border-t border-[#E4E7EC] bg-[#F4F5F7] py-12">
        <div className="container-corporate">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#E2477A]">
                {t('products.conjugates.eyebrow')}
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#1F2430]">
                {t('products.conjugates.title')}
              </h2>
              <p className="mt-2 text-sm text-[#5B6270]">{t('products.conjugates.subtitle')}</p>
            </div>
            <Link
              to={`${buildPath('/request-quote')}?service=${encodeURIComponent('Dye-Drug Conjugates')}`}
              className="btn-primary shrink-0 text-xs"
            >
              <span>{t('products.requestCustom')}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {Array.isArray(conjugateCards) &&
              conjugateCards.map((item) => (
                <div key={item.title} className="card-corporate border-t-2 border-t-[#E2477A] p-5">
                  <h3 className="font-display text-base font-semibold text-[#1F2430]">{item.title}</h3>
                  <p className="mt-2 text-sm text-[#5B6270]">{item.description}</p>
                </div>
              ))}
          </div>
          <p className="mt-4 text-xs text-[#5B6270]">{t('products.conjugates.handlesNote')}</p>
        </div>
      </section>

      <CtaBanner />
    </>
  );
};

export default ProductsPage;
