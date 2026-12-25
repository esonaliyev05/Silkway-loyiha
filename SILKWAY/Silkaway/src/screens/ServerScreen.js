import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Card, Field, Screen, SectionTitle, Txt } from '../components/ui';
import { getOrigin } from '../config';
import { changeServer, parseServer } from '../lib/server';
import { useToastStore } from '../store/useToastStore';

/** Faqat sinov APK'sida ochiladi */
const ServerScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const addToast = useToastStore((s) => s.addToast);
  const [value, setValue] = useState(getOrigin());
  const [error, setError] = useState('');
  const [isChecking, setIsChecking] = useState(false);

  const save = async () => {
    const origin = parseServer(value);
    if (!origin) {
      setError(t('server.invalid'));
      return;
    }
    setError('');
    setIsChecking(true);
    const connected = await changeServer(origin);
    setIsChecking(false);
    if (!connected) {
      setError(t('server.failed', { origin }));
      return;
    }
    addToast(t('server.connected'), 'success');
    navigation.navigate('Tabs');
  };
  return (
    <Screen>
      <Card>
        <SectionTitle icon="server" title={t('server.title')} />
        <Txt muted size={12}>{t('server.hint')}</Txt>
        <Field label={t('server.address')} value={value} onChangeText={setValue} error={error} autoCapitalize="none" autoCorrect={false} keyboardType="url" placeholder="192.168.1.5" onSubmitEditing={save} />
        <Button title={t('server.connect')} icon="check" loading={isChecking} onPress={save} />
      </Card>
    </Screen>
  );
};

export default ServerScreen;
