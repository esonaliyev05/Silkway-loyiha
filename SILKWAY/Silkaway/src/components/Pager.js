import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { IconButton, styles, Txt } from './ui';

const Pager = ({ page, totalPages, onChange }) => {
  const { t } = useTranslation();
  if (totalPages <= 1) return null;
  return (
    <View style={[styles.row, { justifyContent: 'center', gap: 16 }]}>
      <IconButton icon="chevron-left" label={t('common.previous')} disabled={page <= 1} onPress={() => onChange(page - 1)} />
      <Txt muted>{page} / {totalPages}</Txt>
      <IconButton icon="chevron-right" label={t('common.next')} disabled={page >= totalPages} onPress={() => onChange(page + 1)} />
    </View>
  );
};

export default Pager;
