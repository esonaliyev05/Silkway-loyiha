import { useState } from 'react';
import { Image, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { PopIn } from '../components/motion';
import { Button, Card, Field, Screen, styles, Txt } from '../components/ui';
import { useAuthStore } from '../store/useAuthStore';
import { useToastStore } from '../store/useToastStore';
import { colors } from '../theme';

const DEMO = [
  { label: 'Mijoz', phone: '+998 90 123 45 67', password: 'password123' },
  { label: 'Sotuvchi', phone: '+998 90 222 33 44', password: 'seller123' },
];

const LoginScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const { login, isLoading } = useAuthStore();
  const addToast = useToastStore((s) => s.addToast);
  const [form, setForm] = useState({ phone: '', password: '' });
  const [error, setError] = useState('');

  const submit = async () => {
    if (!form.phone.trim() || !form.password) return setError(t('auth.fillAll'));
    const result = await login(form.phone, form.password);
    if (!result.success) return setError(result.error);
    addToast(t('auth.loginSuccess'));
    navigation.goBack();
  };

  return (
    <Screen>
      <View style={{ alignItems: 'center', paddingVertical: 14 }}>
        <PopIn style={{ width: 92, height: 92, borderRadius: 30, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Image source={require('../../assets/adaptive-icon.png')} style={{ width: 88, height: 88 }} />
        </PopIn>
      </View>
      <Card>
        <Txt bold size={20}>{t('auth.welcomeBack')}</Txt>
        <Txt muted>{t('auth.loginDesc')}</Txt>
        {__DEV__ && (
          <View style={styles.row}>
            {DEMO.map(({ label, ...data }) => <Button key={label} variant="plain" title={label} onPress={() => setForm(data)} style={{ flex: 1, minHeight: 38 }} />)}
          </View>
        )}
        {error ? <Txt accessibilityRole="alert" bold style={{ color: colors.danger }}>{error}</Txt> : null}
        <Field label={t('checkout.phone')} placeholder="+998 90 123 45 67" keyboardType="phone-pad" autoComplete="tel" value={form.phone} onChangeText={(phone) => setForm({ ...form, phone })} />
        <Field label={t('auth.password')} secureTextEntry autoCapitalize="none" autoComplete="current-password" value={form.password} onChangeText={(password) => setForm({ ...form, password })} onSubmitEditing={submit} />
        <Button title={t('auth.loginBtn')} loading={isLoading} onPress={submit} />
        <Txt muted size={12}>{t('auth.forgotNotice')}</Txt>
      </Card>
      <Button variant="plain" title={`${t('auth.noAccount')} ${t('auth.registerBtn')}`} onPress={() => navigation.replace('Register')} />
    </Screen>
  );
};

export default LoginScreen;
