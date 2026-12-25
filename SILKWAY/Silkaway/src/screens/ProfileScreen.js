import { useState } from 'react';
import { View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { FadeIn, PressScale } from '../components/motion';
import { ProfileSkeleton } from '../components/skeletons';
import { Badge, Button, Card, Chips, ErrorMessage, Field, IconButton, Screen, SectionTitle, styles, Txt } from '../components/ui';
import { changeLanguage } from '../i18n';
import { languageService } from '../services/shopService';
import { useAuthStore } from '../store/useAuthStore';
import { IS_PREVIEW } from '../config';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { CANCELLED, DELIVERED, useOrderStore } from '../store/useOrderStore';
import { useToastStore } from '../store/useToastStore';
import { colors, radius } from '../theme';

const isActive = (o) => o.status !== DELIVERED && o.status !== CANCELLED;

const Row = ({ icon, title, onPress, color = colors.text }) => (
  <PressScale accessibilityRole="button" onPress={onPress} style={[styles.row, { minHeight: 52, gap: 12 }]}>
    <View style={{ width: 36, height: 36, borderRadius: 11, backgroundColor: color === colors.brand ? colors.brandSoft : colors.soft, alignItems: 'center', justifyContent: 'center' }}>
      <Feather name={icon} size={17} color={color} />
    </View>
    <Txt bold size={14} style={{ flex: 1, color }}>{title}</Txt>
    <Feather name="chevron-right" size={18} color={colors.faint} />
  </PressScale>
);

const useSave = () => {
  const { t } = useTranslation();
  const addToast = useToastStore((s) => s.addToast);
  const [isSaving, setIsSaving] = useState(false);
  const save = async (action) => {
    setIsSaving(true);
    try {
      await action();
      addToast(t('profile.saved'));
      return true;
    } catch (error) {
      addToast(error.message, 'error');
      return false;
    } finally {
      setIsSaving(false);
    }
  };
  return { save, isSaving };
};

const PersonalInfo = ({ user }) => {
  const { t } = useTranslation();
  const { save, isSaving } = useSave();
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const [name, setName] = useState(user.name);
  return (
    <Card>
      <SectionTitle icon="user" title={t('profile.personalInfo')} />
      <Txt muted>{user.phone}</Txt>
      <Field label={t('mobile.fullName')} value={name} onChangeText={setName} />
      <Button title={t('profile.saveChanges')} loading={isSaving} disabled={name.trim().length < 2 || name === user.name} onPress={() => save(() => updateProfile({ name }))} />
    </Card>
  );
};

const EMPTY_ADDRESS = { title: '', city: '', address: '' };
const Addresses = () => {
  const { t } = useTranslation();
  const { save, isSaving } = useSave();
  const { addresses, addAddress, setDefaultAddress, deleteAddress } = useAuthStore();
  const [form, setForm] = useState(null);
  const bind = (key) => ({ value: form[key], onChangeText: (value) => setForm((f) => ({ ...f, [key]: value })) });
  return (
    <Card>
      <SectionTitle icon="map-pin" title={t('mobile.addresses')} />
      {addresses.map((a) => (
        <View key={a.id} style={[styles.row, { borderTopWidth: 1, borderColor: colors.soft, paddingTop: 10 }]}>
          <View style={{ flex: 1, gap: 2 }}>
            <Txt bold>{a.title}</Txt>
            <Txt muted size={12}>{a.city}, {a.address}</Txt>
            {a.isDefault ? <Badge>{t('mobile.isDefault')}</Badge> : (
              <PressScale accessibilityRole="button" disabled={isSaving} onPress={() => save(() => setDefaultAddress(a.id))}>
                <Txt bold size={12} style={{ color: colors.brand }}>{t('mobile.setDefault')}</Txt>
              </PressScale>
            )}
          </View>
          <IconButton icon="trash-2" label={t('common.delete')} color={colors.danger} disabled={isSaving} onPress={() => save(() => deleteAddress(a.id))} />
        </View>
      ))}
      {form ? (
        <>
          <Field label={t('mobile.addressTitle')} {...bind('title')} />
          <Field label={t('checkout.city')} {...bind('city')} />
          <Field label={t('checkout.address')} {...bind('address')} />
          <View style={styles.row}>
            <Button title={t('common.save')} loading={isSaving} onPress={async () => (await save(() => addAddress(form))) && setForm(null)} style={{ flex: 1 }} />
            <Button variant="plain" title={t('common.cancel')} onPress={() => setForm(null)} style={{ flex: 1 }} />
          </View>
        </>
      ) : (
        <Button variant="plain" icon="plus" title={t('mobile.addAddress')} onPress={() => setForm(EMPTY_ADDRESS)} />
      )}
    </Card>
  );
};

const ProfileScreen = ({ navigation }) => {
  const { t, i18n } = useTranslation();
  const { user, logout, initError, init } = useAuthStore();
  const { data: languages = [], isLoading } = useQuery({ queryKey: ['languages'], queryFn: languageService.getAll });
  const orders = useOrderStore((s) => s.orders);
  const favoritesCount = useFavoritesStore((s) => s.items.length);
  const isStaff = user && ['manager', 'boss'].includes(user.role);

  if (initError) return <ErrorMessage error={initError} onRetry={init} />;
  if (isLoading) return <ProfileSkeleton />;
  return (
    <Screen>
      <FadeIn><LinearGradient colors={['#0A1628', '#1E3A63']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.xl, padding: 20, gap: 16 }}>
        <View style={[styles.row, { gap: 14 }]}>
          <View style={{ width: 60, height: 60, borderRadius: 20, backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center' }}>
            {user ? <Txt bold size={22} style={{ color: '#FFFFFF' }}>{user.name[0]?.toUpperCase()}</Txt> : <Feather name="user" size={24} color="#FFFFFF" />}
          </View>
          <View style={{ flex: 1 }}>
            <Txt bold size={17} style={{ color: '#FFFFFF' }}>{user?.name ?? t('auth.welcomeBack')}</Txt>
            <Txt size={12} style={{ color: '#CBD5E1' }}>{user?.phone ?? t('mobile.loginPrompt')}</Txt>
          </View>
        </View>
        {user && !isStaff && (
          <View style={[styles.row, { backgroundColor: '#FFFFFF14', borderRadius: radius.md, paddingVertical: 12 }]}>
            {[['orders.active', orders.filter(isActive).length], ['orders.delivered', orders.filter((o) => o.status === DELIVERED).length], ['favorites.title', favoritesCount]].map(([key, value]) => (
              <View key={key} style={{ flex: 1, alignItems: 'center', gap: 2 }}>
                <Txt bold size={18} style={{ color: '#FFFFFF' }}>{value}</Txt>
                <Txt size={11} style={{ color: '#B3C7E3' }}>{t(key)}</Txt>
              </View>
            ))}
          </View>
        )}
        {!user && (
          <View style={styles.row}>
            <Button title={t('nav.login')} onPress={() => navigation.navigate('Login')} style={{ flex: 1 }} />
            <Button variant="plain" title={t('nav.register')} onPress={() => navigation.navigate('Register')} style={{ flex: 1 }} />
          </View>
        )}
      </LinearGradient></FadeIn>

      <Card style={{ gap: 4 }}>
        {user && !isStaff && <Row icon="shopping-bag" color={colors.brand} title={t(user.role === 'seller' ? 'nav.seller' : 'nav.becomeSeller')} onPress={() => navigation.navigate('Seller')} />}
        {isStaff && <Txt muted>{t('mobile.staff')}</Txt>}
        <Row icon="heart" title={t('favorites.title')} onPress={() => navigation.navigate('Favorites')} />
        <Row icon="truck" title={t('nav.trackPackage')} onPress={() => navigation.navigate('Tracking')} />
        {IS_PREVIEW && <Row icon="server" title={t('server.title')} onPress={() => navigation.navigate('Server')} />}
      </Card>

      <Card>
        <Chips wrap label={t('mobile.language')} value={i18n.language} onChange={changeLanguage} options={languages.map((l) => ({ id: l.code, label: `${l.flag} ${l.name}` }))} />
      </Card>
      {user && (
        <>
          <PersonalInfo key={user.name} user={user} />
          <Addresses />
          <Button variant="plain" icon="log-out" title={t('nav.logout')} onPress={logout} />
        </>
      )}
    </Screen>
  );
};

export default ProfileScreen;
