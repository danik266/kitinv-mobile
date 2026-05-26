import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';

import { AccessibleShell, EmptyState, SectionTitle } from '@/components/production/AccessibleShell';
import { LanguageControl } from '@/components/production/LanguageControl';
import { phraseCategoryOrder } from '@/data/productionPhrases';
import { phraseRepository, statisticsService, syncService } from '@/services/productionServices';
import { AppLanguage, PhraseCategory, PhraseRecord } from '@/types/production';
import { Brand, BorderRadius, Spacing } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';

const emptyForm = {
  text: '',
  language: 'ru' as AppLanguage,
  category: 'greeting' as PhraseCategory,
  mediaId: '',
  videoPath: '',
};

export default function AdminPhrasesScreen() {
  const { editId } = useLocalSearchParams<{ editId?: string }>();
  const { t } = useTranslation();
  const { fontSizeMultiplier, getFontFamily, colors } = useAccessibility();
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [adminPhrases, setAdminPhrases] = useState<PhraseRecord[]>([]);
  const [syncMessage, setSyncMessage] = useState('');

  const load = useCallback(async () => {
    const [ru, kz, sync] = await Promise.all([
      phraseRepository.list({ language: 'ru' }),
      phraseRepository.list({ language: 'kz' }),
      syncService.getStatus(),
    ]);
    setAdminPhrases([...ru, ...kz].filter((phrase) => phrase.source === 'admin'));
    setSyncMessage(sync.message);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    async function hydrateEdit() {
      if (!editId) return;
      const phrase = await phraseRepository.findById(editId);
      if (!phrase || phrase.source !== 'admin') return;
      setEditingId(phrase.id);
      setForm({
        text: phrase.text,
        language: phrase.language,
        category: phrase.category,
        mediaId: phrase.mediaId ?? phrase.gestureKey ?? '',
        videoPath: phrase.videoPath ?? '',
      });
    }
    hydrateEdit();
  }, [editId]);

  const canSave = form.text.trim().length > 0;
  const categoryOptions = useMemo(() => phraseCategoryOrder, []);

  const save = async () => {
    if (!canSave) return;
    const payload = {
      language: form.language,
      text: form.text.trim(),
      category: form.category,
      mediaId: form.mediaId.trim() || undefined,
      gestureKey: form.mediaId.trim() || undefined,
      videoPath: form.videoPath.trim() || undefined,
    };
    if (editingId) {
      await phraseRepository.update(editingId, payload);
    } else {
      await phraseRepository.create(payload);
      await statisticsService.incrementAdminPhraseCreated();
    }
    setForm(emptyForm);
    setEditingId(null);
    await load();
    Alert.alert(t('admin.saved'));
  };

  const remove = async (phrase: PhraseRecord) => {
    if (phrase.source !== 'admin') {
      Alert.alert(t('admin.onlyAdminDelete'));
      return;
    }
    await phraseRepository.delete(phrase.id);
    await load();
    Alert.alert(t('admin.deleted'));
  };

  const edit = (phrase: PhraseRecord) => {
    setEditingId(phrase.id);
    setForm({
      text: phrase.text,
      language: phrase.language,
      category: phrase.category,
      mediaId: phrase.mediaId ?? phrase.gestureKey ?? '',
      videoPath: phrase.videoPath ?? '',
    });
  };

  return (
    <AccessibleShell title={t('admin.title')} subtitle={t('admin.subtitle')} right={<LanguageControl />}>
      <View style={[styles.syncCard, { backgroundColor: colors.backgroundElement, borderColor: colors.cardBorder }]}>
        <SymbolView name="arrow.triangle.2.circlepath" size={22} tintColor={Brand.primary} />
        <Text style={[styles.syncText, { color: colors.textSecondary, fontSize: 13 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>
          {syncMessage}
        </Text>
      </View>

      <SectionTitle>{editingId ? t('common.edit') : t('admin.newPhrase')}</SectionTitle>
      <View style={[styles.form, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <TextInput
          value={form.text}
          onChangeText={(text) => setForm((current) => ({ ...current, text }))}
          placeholder={t('admin.text')}
          placeholderTextColor={colors.textSecondary}
          multiline
          style={[styles.input, styles.textArea, { color: colors.text, borderColor: colors.cardBorder, fontSize: 17 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}
        />
        <View style={styles.chips}>
          {(['ru', 'kz'] as AppLanguage[]).map((language) => (
            <Chip
              key={language}
              label={language.toUpperCase()}
              selected={form.language === language}
              onPress={() => setForm((current) => ({ ...current, language }))}
            />
          ))}
        </View>
        <View style={styles.chips}>
          {categoryOptions.map((category) => (
            <Chip
              key={category}
              label={t(`categories.${category}`)}
              selected={form.category === category}
              onPress={() => setForm((current) => ({ ...current, category }))}
            />
          ))}
        </View>
        <TextInput
          value={form.mediaId}
          onChangeText={(mediaId) => setForm((current) => ({ ...current, mediaId }))}
          placeholder={t('admin.mediaId')}
          placeholderTextColor={colors.textSecondary}
          style={[styles.input, { color: colors.text, borderColor: colors.cardBorder, fontFamily: getFontFamily('sansMedium') }]}
        />
        <TextInput
          value={form.videoPath}
          onChangeText={(videoPath) => setForm((current) => ({ ...current, videoPath }))}
          placeholder={t('admin.videoPath')}
          placeholderTextColor={colors.textSecondary}
          style={[styles.input, { color: colors.text, borderColor: colors.cardBorder, fontFamily: getFontFamily('sansMedium') }]}
        />
        <Pressable
          disabled={!canSave}
          onPress={save}
          style={[styles.save, { opacity: canSave ? 1 : 0.45 }]}
        >
          <Text style={[styles.saveText, { fontFamily: getFontFamily('sansBold') }]}>{t('common.save')}</Text>
        </Pressable>
      </View>

      <SectionTitle>{t('phrase.admin')}</SectionTitle>
      {adminPhrases.length === 0 ? (
        <EmptyState icon="tray.fill" title={t('common.empty')} text={t('admin.empty')} />
      ) : (
        adminPhrases.map((phrase) => (
          <View key={phrase.id} style={[styles.phraseCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Text style={[styles.phraseText, { color: colors.text, fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
              {phrase.text}
            </Text>
            <Text style={[styles.meta, { color: colors.textSecondary, fontFamily: getFontFamily('sansMedium') }]}>
              {phrase.language.toUpperCase()} · {t(`categories.${phrase.category}`)}
            </Text>
            <View style={styles.actions}>
              <Pressable onPress={() => edit(phrase)} style={styles.smallButton}>
                <Text style={styles.smallButtonText}>{t('common.edit')}</Text>
              </Pressable>
              <Pressable onPress={() => remove(phrase)} style={[styles.smallButton, styles.deleteButton]}>
                <Text style={[styles.smallButtonText, { color: '#FFFFFF' }]}>{t('common.delete')}</Text>
              </Pressable>
            </View>
          </View>
        ))
      )}
    </AccessibleShell>
  );

  function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
    return (
      <Pressable onPress={onPress} style={[styles.chip, { backgroundColor: selected ? Brand.primary : colors.backgroundElement, borderColor: colors.cardBorder }]}>
        <Text style={[styles.chipText, { color: selected ? '#FFFFFF' : colors.text, fontFamily: getFontFamily('sansBold') }]}>{label}</Text>
      </Pressable>
    );
  }
}

const styles = StyleSheet.create({
  syncCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    flexDirection: 'row',
    gap: 10,
  },
  syncText: {
    flex: 1,
    lineHeight: 19,
  },
  form: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    gap: 12,
  },
  input: {
    minHeight: 52,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  textArea: {
    minHeight: 112,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minHeight: 40,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 12,
  },
  save: {
    minHeight: 54,
    borderRadius: BorderRadius.md,
    backgroundColor: Brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  phraseCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    gap: 8,
  },
  phraseText: {
    lineHeight: 23,
  },
  meta: {
    fontSize: 13,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'flex-end',
  },
  smallButton: {
    minHeight: 40,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: Brand.primaryFaded,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
  },
  smallButtonText: {
    color: Brand.primary,
    fontWeight: '900',
  },
});
