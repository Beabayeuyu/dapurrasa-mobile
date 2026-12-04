import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, BackHandler, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Asset } from 'expo-asset';
import { WebView } from 'react-native-webview';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const PAGES = {
  home: { label: 'Beranda', icon: 'home-outline', asset: require('./assets/screens/home.html') },
  category: { label: 'Kategori', icon: 'grid-outline', asset: require('./assets/screens/category.html') },
  promo: { label: 'Promo', icon: 'pricetag-outline', asset: require('./assets/screens/promo.html') },
  profile: { label: 'Profil', icon: 'person-outline', asset: require('./assets/screens/profile.html') },
  login: { label: 'Masuk', icon: 'log-in-outline', asset: require('./assets/screens/login.html') },
};
const ORDER = ['home', 'category', 'promo', 'profile', 'login'];

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:4000';

function AppContent() {
  const insets = useSafeAreaInsets();
  const [active, setActive] = useState('home');
  const [pageUris, setPageUris] = useState({});
  const [loading, setLoading] = useState(true);
  const [webKey, setWebKey] = useState(0);
  const [auth, setAuth] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const entries = await Promise.all(
        Object.entries(PAGES).map(async ([key, page]) => {
          const asset = Asset.fromModule(page.asset);
          await asset.downloadAsync();
          return [key, asset.localUri || asset.uri];
        })
      );
      if (mounted) {
        setPageUris(Object.fromEntries(entries));
        setLoading(false);
      }
    })().catch((err) => {
      console.warn('Tidak dapat memuat halaman DapurRasa:', err);
      if (mounted) setLoading(false);
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (active !== 'home') {
        setActive('home');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [active]);

  const currentUri = pageUris[active];
  const injected = `
    window.__DAPURRASA_API_BASE__ = ${JSON.stringify(API_BASE_URL)};
    window.__DAPURRASA_AUTH__ = ${JSON.stringify(auth)};
    window.__DAPURRASA_TOKEN__ = ${JSON.stringify(auth ? auth.token : null)};
    (function() {
      function adjustPage() {
        try {
          document.querySelectorAll('nav.fixed.bottom-0').forEach(function(el) {
            el.style.setProperty('display', 'none', 'important');
          });
          document.documentElement.style.backgroundColor = '#fbf9f5';
          document.body.style.paddingBottom = '12px';
        } catch (e) {}
      }
      adjustPage();
      setTimeout(adjustPage, 400);
      setTimeout(adjustPage, 1200);
    })();
    true;
  `;

  const handleWebViewMessage = (event) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);
      if (!message || !message.type) {
        return;
      }

      if (message.type === 'AUTH_SUCCESS') {
        setAuth({
          token: message.token || null,
          user: message.user || null,
          wallet: message.wallet || null,
        });
        setActive('home');
        setWebKey((key) => key + 1);
        return;
      }

      if (message.type === 'PROFILE_UPDATED') {
        setAuth((previous) => ({
          token: previous ? previous.token : null,
          user: message.user || (previous ? previous.user : null),
          wallet: message.wallet || (previous ? previous.wallet : null),
        }));
        return;
      }

      if (message.type === 'AUTH_LOGOUT') {
        setAuth(null);
        setActive('login');
        setWebKey((key) => key + 1);
        return;
      }

      if (message.type === 'NAVIGATE' && PAGES[message.target]) {
        setActive(message.target);
        setWebKey((key) => key + 1);
      }
    } catch (error) {
      console.warn('Pesan WebView tidak dapat diproses:', event.nativeEvent.data);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" backgroundColor="#fbf9f5" />
      <View style={styles.webArea}>
        {loading || !currentUri ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#9e3d00" />
            <Text style={styles.loadingText}>Menyiapkan DapurRasa...</Text>
          </View>
        ) : (
          <WebView
            key={`${active}-${webKey}`}
            source={{ uri: currentUri }}
            originWhitelist={['*']}
            javaScriptEnabled
            domStorageEnabled
            startInLoadingState
            renderLoading={() => (
              <View style={styles.loading}>
                <ActivityIndicator size="large" color="#9e3d00" />
                <Text style={styles.loadingText}>Memuat halaman...</Text>
              </View>
            )}
            injectedJavaScript={injected}
            injectedJavaScriptBeforeContentLoaded={injected}
            onMessage={handleWebViewMessage}
            allowFileAccess
            allowFileAccessFromFileURLs
            allowUniversalAccessFromFileURLs
            mixedContentMode="always"
            setSupportMultipleWindows={false}
            onError={(event) => console.warn('WebView error:', event.nativeEvent)}
            onHttpError={(event) => console.warn('HTTP error:', event.nativeEvent.statusCode)}
            style={styles.webview}
          />
        )}
      </View>
      <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        {ORDER.map((key) => {
          const page = PAGES[key];
          const selected = active === key;
          return (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={() => {
                setActive(key);
                setWebKey((n) => n + 1);
              }}
              style={styles.tab}
            >
              <Ionicons name={page.icon} size={22} color={selected ? '#9e3d00' : '#88776e'} />
              <Text style={[styles.tabLabel, selected && styles.tabLabelActive]}>{page.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fbf9f5' },
  webArea: { flex: 1, backgroundColor: '#fbf9f5' },
  webview: { flex: 1, backgroundColor: '#fbf9f5' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fbf9f5' },
  loadingText: { marginTop: 12, color: '#594238', fontSize: 13, fontWeight: '600' },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e8ddd6',
    paddingTop: 8,
    minHeight: Platform.OS === 'android' ? 62 : 58,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  tabLabel: { fontSize: 10, color: '#88776e', fontWeight: '500' },
  tabLabelActive: { color: '#9e3d00', fontWeight: '800' },
});
