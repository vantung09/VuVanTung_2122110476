import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { getCategories, getProducts } from '../api/endpoints';
import ProductCard from '../components/ProductCard';
import { Empty, ErrorView, Loading } from '../components/ui';
import { colors } from '../theme';

const SORTS = [
  { key: 'newest', label: 'Mới nhất' },
  { key: 'bestseller', label: 'Bán chạy' },
  { key: 'price_asc', label: 'Giá tăng' },
  { key: 'price_desc', label: 'Giá giảm' },
];

export default function HomeScreen({ navigation }) {
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const requestId = useRef(0);

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data))
      .catch(() => {});
  }, []);

  // Debounce search typing.
  useEffect(() => {
    const t = setTimeout(() => setSearch(q.trim()), 400);
    return () => clearTimeout(t);
  }, [q]);

  const load = useCallback(
    async (nextPage = 1, mode = 'initial') => {
      const id = ++requestId.current;
      if (mode === 'initial') setLoading(true);
      if (mode === 'refresh') setRefreshing(true);
      if (mode === 'more') setLoadingMore(true);
      setError(null);
      try {
        const res = await getProducts({ page: nextPage, per_page: 12, category, sort, q: search });
        if (id !== requestId.current) return; // a newer request replaced this one
        setProducts((prev) => (nextPage === 1 ? res.data : [...prev, ...res.data]));
        setPage(res.meta.current_page);
        setLastPage(res.meta.last_page);
        setTotal(res.meta.total);
      } catch (e) {
        if (id === requestId.current) setError(e.message);
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setRefreshing(false);
          setLoadingMore(false);
        }
      }
    },
    [category, sort, search],
  );

  useEffect(() => {
    load(1);
  }, [load]);

  const loadMore = () => {
    if (!loadingMore && !loading && page < lastPage) load(page + 1, 'more');
  };

  const header = (
    <View>
      <Text style={styles.hero}>Hoa tươi giao tận nơi 🌸</Text>
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder="Tìm bó hoa, loài hoa…"
        placeholderTextColor="#a8978b"
        style={styles.search}
        returnKeyType="search"
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
        <Chip label="Tất cả" active={category === ''} onPress={() => setCategory('')} />
        {categories.map((c) => (
          <Chip
            key={c.id}
            label={`${c.name}${c.products_count != null ? ` (${c.products_count})` : ''}`}
            active={category === c.slug}
            onPress={() => setCategory(c.slug)}
          />
        ))}
      </ScrollView>
      <View style={styles.sortRow}>
        {SORTS.map((s) => (
          <Pressable key={s.key} onPress={() => setSort(s.key)}>
            <Text style={[styles.sort, sort === s.key && styles.sortActive]}>{s.label}</Text>
          </Pressable>
        ))}
      </View>
      {!loading && !error ? <Text style={styles.count}>{total} sản phẩm</Text> : null}
    </View>
  );

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 10, flexGrow: 1 }}
      data={loading || error ? [] : products}
      keyExtractor={(item) => String(item.id)}
      numColumns={2}
      ListHeaderComponent={header}
      renderItem={({ item }) => (
        <ProductCard product={item} onPress={() => navigation.navigate('ProductDetail', { id: item.id, name: item.name })} />
      )}
      ListEmptyComponent={
        loading ? (
          <Loading />
        ) : error ? (
          <ErrorView message={error} onRetry={() => load(1)} />
        ) : (
          <Empty text="Không tìm thấy sản phẩm phù hợp." />
        )
      }
      ListFooterComponent={loadingMore ? <ActivityIndicator style={{ margin: 16 }} color={colors.gold} /> : null}
      onEndReached={loadMore}
      onEndReachedThreshold={0.4}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(1, 'refresh')} />}
    />
  );
}

function Chip({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hero: { fontSize: 22, fontWeight: '800', color: colors.ink, marginHorizontal: 6, marginBottom: 10 },
  search: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginHorizontal: 6,
    marginBottom: 10,
    color: colors.ink,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginLeft: 6,
  },
  chipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { color: colors.ink, fontWeight: '600' },
  sortRow: { flexDirection: 'row', gap: 14, marginHorizontal: 6, marginVertical: 6 },
  sort: { color: colors.muted },
  sortActive: { color: colors.rose, fontWeight: '700' },
  count: { color: colors.muted, marginHorizontal: 6, fontSize: 12 },
});
