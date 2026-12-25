import { useState } from 'react';
import { Image, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { PopIn } from '../components/motion';
import { Button, Card, Field, Screen, Txt } from '../components/ui';
import { useAuthStore } from '../store/useAuthStore';
import { useToastStore } from '../store/useToastStore';
import { colors } from '../theme';

const RegisterScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const { register, isLoading } = useAuthStore();
  const addToast = useToastStore((s) => s.addToast);
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '+998 ', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const bind = (key) => ({
    value: form[key],
    error: errors[key],
    onChangeText: (value) => {
      setForm((f) => ({ ...f, [key]: value }));
      setErrors((e) => ({ ...e, [key]: undefined }));
    },
  });

  const submit = async () => {
    const next = {
      ...(!form.firstName.trim() && { firstName: t('auth.fillAll') }),
      ...(!form.lastName.trim() && { lastName: t('auth.fillAll') }),
      ...(form.phone.replace(/\D/g, '').length < 9 && { phone: t('auth.invalidPhone') }),
      ...(form.password.length < 6 && { password: t('auth.passwordTooShort') }),
      ...(form.password !== form.confirm && { confirm: t('auth.passwordMismatch') }),
    };
    setErrors(next);
    if (Object.keys(next).length) return;
    const result = await register(form);
    if (!result.success) return setErrors({ form: result.error });
    addToast(t('auth.registerSuccess'));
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
        <Txt bold size={20}>{t('auth.registerTitle')}</Txt>
        <Txt muted>{t('auth.registerDesc')}</Txt>
        {errors.form ? <Txt accessibilityRole="alert" bold style={{ color: colors.danger }}>{errors.form}</Txt> : null}
        <Field label={t('auth.firstName')} autoComplete="given-name" {...bind('firstName')} />
        <Field label={t('auth.lastName')} autoComplete="family-name" {...bind('lastName')} />
        <Field label={t('checkout.phone')} keyboardType="phone-pad" autoComplete="tel" {...bind('phone')} />
        <Field label={t('auth.password')} secureTextEntry autoCapitalize="none" autoComplete="new-password" {...bind('password')} />
        <Field label={t('auth.confirmPassword')} secureTextEntry autoCapitalize="none" autoComplete="new-password" {...bind('confirm')} />
        <Button title={t('auth.registerBtn')} loading={isLoading} onPress={submit} />
      </Card>
      <Button variant="plain" title={`${t('auth.haveAccount')} ${t('auth.loginBtn')}`} onPress={() => navigation.replace('Login')} />
    </Screen>
  );
};

export default RegisterScreen;
