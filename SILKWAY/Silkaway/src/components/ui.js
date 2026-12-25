import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { IS_PREVIEW } from '../config';
import { formatNumber } from '../lib/format';
import { colors, radius, shadow } from '../theme';
import { Spinner } from './Loader';
import { FadeIn, PopIn, PressScale } from './motion';

export const Txt = ({ style, bold, muted, size = 13, ...props }) => (
  <Text style={[{ fontSize: size, color: muted ? colors.muted : colors.text, fontWeight: bold ? '700' : '400' }, style]} {...props} />
);

export const Money = ({ value, ...props }) => {
  const { t } = useTranslation();
  return <Txt bold {...props}>{formatNumber(value)} {t('common.som')}</Txt>;
};

export const Card = ({ style, ...props }) => <View style={[styles.card, style]} {...props} />;

/** done: amal bajarilganini belgi bilan ko'rsatadi */
export const Button = ({ title, icon, onPress, loading, done, disabled, variant = 'primary', style }) => {
  const isPlain = variant === 'plain';
  const color = isPlain ? colors.text : '#FFFFFF';
  const off = disabled || loading;
  const background = done ? colors.success : isPlain ? colors.soft : variant === 'dark' ? colors.primary : colors.brand;
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      onPress={onPress}
      style={[styles.button, { backgroundColor: background, opacity: off ? 0.55 : 1 }, variant === 'primary' && !off && !done && shadow.brand, style]}
    >
      {loading ? <Spinner size={18} color={color} /> : done ? <PopIn><Feather name="check" size={18} color={color} /></PopIn> : icon && <Feather name={icon} size={16} color={color} />}
      <Txt bold style={{ color, flexShrink: 1, textAlign: 'center' }}>{title}</Txt>
    </PressScale>
  );
};

export const IconButton = ({ icon, label, onPress, disabled, color = colors.text, style }) => (
  <PressScale
    accessibilityRole="button"
    accessibilityLabel={label}
    disabled={disabled}
    onPress={onPress}
    hitSlop={6}
    style={[styles.iconButton, disabled && { opacity: 0.4 }, style]}
  >
    <Feather name={icon} size={16} color={color} />
  </PressScale>
);

export const Field = ({ label, error, style, multiline, onFocus, onBlur, ...props }) => {
  const [isFocused, setIsFocused] = useState(false);
  return (
    <View style={[{ gap: 6 }, style]}>
      {label && <Txt bold size={12}>{label}</Txt>}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.faint}
        multiline={multiline}
        onFocus={(e) => {
          setIsFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setIsFocused(false);
          onBlur?.(e);
        }}
        style={[styles.input, isFocused && styles.inputFocused, multiline && { minHeight: 84, textAlignVertical: 'top' }, error && { borderColor: colors.danger }]}
        {...props}
      />
      {error ? <Txt size={11} style={{ color: colors.danger }}>{error}</Txt> : null}
    </View>
  );
};

/** Bitta tanlov: options = [{ id, label }] */
export const Chips = ({ label, options, value, onChange, wrap }) => {
  const list = options.map((o) => {
    const active = o.id === value;
    return (
      <PressScale
        key={String(o.id)}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        onPress={() => onChange(o.id)}
        style={[styles.chip, active && { backgroundColor: colors.primary, borderColor: colors.primary }]}
      >
        <Txt bold size={12} style={{ color: active ? '#FFFFFF' : colors.muted }}>{o.label}</Txt>
      </PressScale>
    );
  });
  return (
    <View style={{ gap: 6 }}>
      {label && <Txt bold size={12}>{label}</Txt>}
      {wrap ? (
        <View style={[styles.row, { flexWrap: 'wrap' }]}>{list}</View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>{list}</ScrollView>
      )}
    </View>
  );
};

export const Stars = ({ value, size = 14, onChange }) => {
  const { t } = useTranslation();
  return (
    <View style={[styles.row, { gap: onChange ? 8 : 2 }]}>
      {[1, 2, 3, 4, 5].map((n) => {
        const star = <Txt size={size} style={{ color: n <= Math.round(value) ? colors.star : colors.border, lineHeight: size * 1.3 }}>★</Txt>;
        return onChange ? (
          <PressScale key={n} accessibilityRole="radio" accessibilityState={{ checked: n === value }} accessibilityLabel={t('reviews.star', { count: n })} onPress={() => onChange(n)}>
            {star}
          </PressScale>
        ) : (
          <View key={n}>{star}</View>
        );
      })}
    </View>
  );
};

export const Badge = ({ children, color = colors.success }) => (
  <View style={[styles.badge, { backgroundColor: `${color}1A` }]}><Txt bold size={11} style={{ color }}>{children}</Txt></View>
);

const STATUS_COLORS = { Delivered: colors.success, Cancelled: colors.danger, 'New Order': '#B45309', 'Out for Delivery': '#2563EB' };
export const StatusBadge = ({ status }) => {
  const { t } = useTranslation();
  return <Badge color={STATUS_COLORS[status] ?? colors.brandDark}>{t(`orderStatus.${status}`)}</Badge>;
};

/** Bo'sh holat yoki xato */
export const Message = ({ icon = 'inbox', title, text, action, onAction }) => (
  <FadeIn style={styles.message}>
    <PopIn style={styles.messageIcon}><Feather name={icon} size={34} color={colors.brand} /></PopIn>
    <Txt bold size={16} style={{ textAlign: 'center' }}>{title}</Txt>
    {text ? <Txt muted style={{ textAlign: 'center' }}>{text}</Txt> : null}
    {action && <Button title={action} onPress={onAction} style={{ marginTop: 8 }} />}
  </FadeIn>
);

export const ErrorMessage = ({ error, onRetry }) => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  return (
    <View style={{ flexGrow: 1 }}>
      <Message icon="alert-circle" title={t('common.error')} text={typeof error === 'string' ? error : error.message} action={t('common.retry')} onAction={onRetry} />
      {IS_PREVIEW && <Button variant="plain" icon="server" title={t('server.title')} onPress={() => navigation.navigate('Server')} style={{ alignSelf: 'center', marginBottom: 16 }} />}
    </View>
  );
};

/** Aylanadigan sahifa: klaviatura maydonlarni yopmaydi, tugmalar bir bosishda ishlaydi */
export const Screen = ({ children, style, ...props }) => (
  <ScrollView
    style={{ backgroundColor: colors.background }}
    contentContainerStyle={[{ padding: 16, gap: 14, paddingBottom: 32 }, style]}
    keyboardShouldPersistTaps="handled"
    automaticallyAdjustKeyboardInsets
    {...props}
  >
    {children}
  </ScrollView>
);

export const Line = ({ label, value, bold, color }) => (
  <View style={[styles.row, { justifyContent: 'space-between' }]}>
    <Txt muted={!bold} bold={bold}>{label}</Txt>
    <Txt bold style={color && { color }}>{value}</Txt>
  </View>
);

/** Belgili sarlavha */
export const SectionTitle = ({ icon, title }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
    <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: colors.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
      <Feather name={icon} size={15} color={colors.brand} />
    </View>
    <Txt bold size={16} style={{ flex: 1 }}>{title}</Txt>
  </View>
);

export const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 10, ...shadow.card },
  button: { minHeight: 48, borderRadius: radius.md, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  iconButton: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' },
  input: { minHeight: 48, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: colors.text },
  inputFocused: { borderColor: colors.brand, ...(Platform.OS === 'web' && { outlineStyle: 'none' }) },
  chip: { minHeight: 38, justifyContent: 'center', paddingHorizontal: 15, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 },
  message: { flex: 1, minHeight: 280, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 24 },
  messageIcon: { width: 84, height: 84, borderRadius: radius.xl, backgroundColor: colors.brandSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  bottomBar: { backgroundColor: colors.card, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: 16, gap: 10, ...shadow.raised },
});
