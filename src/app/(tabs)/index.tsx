import React from 'react';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { AccessibleShell, ActionButton, SectionTitle } from '@/components/production/AccessibleShell';
import { LanguageControl } from '@/components/production/LanguageControl';

export default function HomeScreen() {
  const { t } = useTranslation();

  return (
    <AccessibleShell
      title={t('home.title')}
      subtitle={t('home.subtitle')}
      right={<LanguageControl />}
    >
      <SectionTitle>{t('home.title')}</SectionTitle>
      <ActionButton
        variant="primary"
        icon="mic.fill"
        label={t('home.speech')}
        description={t('home.speechDesc')}
        onPress={() => router.push('/speech')}
      />
      <ActionButton
        icon="list.bullet.rectangle.portrait.fill"
        label={t('home.phrases')}
        description={t('home.phrasesDesc')}
        onPress={() => router.push('/phrases')}
      />
      <ActionButton
        icon="checklist"
        label={t('home.instructions')}
        description={t('home.instructionsDesc')}
        onPress={() => router.push('/instructions')}
      />
      <ActionButton
        icon="map.fill"
        label={t('home.map')}
        description={t('home.mapDesc')}
        onPress={() => router.push('/navigation-map')}
      />
      <ActionButton
        icon="gearshape.fill"
        label={t('home.settings')}
        description={t('home.settingsDesc')}
        onPress={() => router.push('/profile')}
      />
      <ActionButton
        icon="info.circle.fill"
        label={t('home.about')}
        description={t('home.aboutDesc')}
        onPress={() => router.push('/about')}
      />
    </AccessibleShell>
  );
}
