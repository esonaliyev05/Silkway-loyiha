import { useState } from 'react';
import { View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import * as ImagePicker from 'expo-image-picker';
import { useTranslation } from 'react-i18next';
import { uploadService } from '../services/uploadService';
import { useToastStore } from '../store/useToastStore';
import { colors, radius } from '../theme';
import { Spinner } from './Loader';
import { FadeIn, PressScale } from './motion';
import Photo from './Photo';
import { Button, Field, IconButton, styles, Txt } from './ui';

const MAX = 20;
const PER_REQUEST = 8;
const tile = { width: '30%', flexGrow: 1, maxWidth: 130, aspectRatio: 1, borderRadius: radius.md, overflow: 'hidden' };

/** Mahsulot rasmlari: galereyadan yuklash yoki havola. onChange(yangilash funksiyasi) */
const ImageUploader = ({ images, onChange, onBusy }) => {
  const { t } = useTranslation();
  const addToast = useToastStore((s) => s.addToast);
  const [isUploading, setIsUploading] = useState(false);
  const [link, setLink] = useState(null);
  const add = (urls) => onChange((current) => [...new Set([...current, ...urls])].slice(0, MAX));

  const pick = async () => {
    try {
      // Android va iOS tizim galereyasi: butun galereyaga ruxsat so'ralmaydi
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: Math.min(PER_REQUEST, MAX - images.length), quality: 0.8 });
      if (result.canceled) return;
      setIsUploading(true);
      onBusy(true);
      add(await uploadService.images(result.assets.slice(0, PER_REQUEST)));
    } catch (error) {
      addToast(error.message, 'error', 5000);
    } finally {
      setIsUploading(false);
      onBusy(false);
    }
  };
  const addLink = () => {
    if (link.trim()) add([link.trim()]);
    setLink(null);
  };

  return (
    <View style={{ gap: 8 }}>
      <Txt bold size={12}>{t('seller.images')}</Txt>
      <Txt muted size={11}>{t('seller.imagesHint')}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {images.map((url, i) => (
          <FadeIn key={url} style={tile}>
            <Photo uri={url} style={{ width: '100%', height: '100%' }} />
            {i === 0 && <View style={[styles.badge, { position: 'absolute', left: 6, top: 6, backgroundColor: colors.brand }]}><Txt bold size={10} style={{ color: '#FFFFFF' }}>{t('seller.mainImage')}</Txt></View>}
            <View style={{ position: 'absolute', left: 5, right: 5, bottom: 5, flexDirection: 'row', justifyContent: 'space-between' }}>
              {i > 0 ? <IconButton icon="star" label={`${t('seller.makeMain')} ${i + 1}`} onPress={() => onChange((c) => [c[i], ...c.filter((_, n) => n !== i)])} style={{ width: 32, height: 32, backgroundColor: '#FFFFFFF0' }} /> : <View />}
              <IconButton icon="trash-2" color={colors.danger} label={`${t('common.delete')} ${i + 1}`} onPress={() => onChange((c) => c.filter((v) => v !== url))} style={{ width: 32, height: 32, backgroundColor: '#FFFFFFF0' }} />
            </View>
          </FadeIn>
        ))}
        {images.length < MAX && (
          <PressScale
            accessibilityRole="button"
            accessibilityLabel={t('seller.uploadImage')}
            disabled={isUploading}
            onPress={pick}
            style={[tile, { backgroundColor: colors.brandSoft, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.brandLight, alignItems: 'center', justifyContent: 'center', gap: 6, padding: 6 }]}
          >
            {isUploading ? <Spinner size={26} /> : <Feather name="upload-cloud" size={24} color={colors.brand} />}
            <Txt bold size={11} style={{ color: colors.brandDark, textAlign: 'center' }}>{t('seller.uploadImage')}</Txt>
          </PressScale>
        )}
      </View>
      {link === null ? (
        <Button variant="plain" icon="link" title={t('seller.addByLink')} onPress={() => setLink('')} style={{ minHeight: 42 }} />
      ) : (
        <View style={styles.row}>
          <Field style={{ flex: 1 }} accessibilityLabel={t('seller.addByLink')} autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="https://..." value={link} onChangeText={setLink} onSubmitEditing={addLink} />
          <IconButton icon="check" label={t('common.save')} color="#FFFFFF" onPress={addLink} style={{ width: 48, height: 48, backgroundColor: colors.brand }} />
        </View>
      )}
    </View>
  );
};

export default ImageUploader;
