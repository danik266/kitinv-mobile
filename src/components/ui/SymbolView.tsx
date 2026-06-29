import React from 'react';
import { StyleProp, TextStyle } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

type SymbolViewProps = {
  name: string;
  size?: number;
  tintColor?: string;
  color?: string;
  style?: StyleProp<TextStyle>;
  weight?: string;
};

const symbolMap: Record<string, React.ComponentProps<typeof Ionicons>['name']> = {
  'arrow.left': 'arrow-back',
  'arrow.right': 'arrow-forward',
  'arrow.right.circle.fill': 'arrow-forward-circle',
  'arrow.triangle.2.circlepath': 'refresh',
  'brain.head.profile': 'sparkles',
  'captions.bubble.fill': 'chatbox-ellipses',
  'chart.bar.fill': 'bar-chart',
  checkmark: 'checkmark',
  checklist: 'checkbox',
  'checkmark.circle.fill': 'checkmark-circle',
  'checkmark.seal.fill': 'shield-checkmark',
  'chevron.left': 'chevron-back',
  'chevron.right': 'chevron-forward',
  'circle.lefthalf.filled': 'contrast',
  'delete.left.fill': 'backspace',
  'doc.on.doc.fill': 'copy',
  'exclamationmark.triangle.fill': 'warning',
  'eye.fill': 'eye',
  'eye.slash.fill': 'eye-off',
  'figure.roll': 'accessibility',
  'figure.walk.circle.fill': 'walk',
  'flame.fill': 'flame',
  gearshape: 'settings-outline',
  'gearshape.fill': 'settings',
  globe: 'globe',
  'gobackward.10': 'play-back',
  'goforward.10': 'play-forward',
  hand: 'hand-left-outline',
  'hand.raised.fill': 'hand-left',
  heart: 'heart-outline',
  'heart.fill': 'heart',
  hourglass: 'hourglass',
  house: 'home-outline',
  'house.fill': 'home',
  'info.circle.fill': 'information-circle',
  keyboard: 'keypad-outline',
  'keyboard.fill': 'keypad',
  'list.bullet.rectangle.portrait.fill': 'list',
  magnifyingglass: 'search',
  'map.fill': 'map',
  'mappin.and.ellipse': 'location',
  'mic.fill': 'mic',
  'pause.fill': 'pause',
  pencil: 'pencil',
  'person.2.badge.gearshape.fill': 'people',
  'person.2.fill': 'people',
  'phone.down.fill': 'call',
  'play.fill': 'play',
  'play.rectangle.fill': 'play-circle',
  'plus.circle.fill': 'add-circle',
  'speaker.wave.2.fill': 'volume-high',
  space: 'remove',
  sparkles: 'sparkles',
  star: 'star-outline',
  'star.fill': 'star',
  'star.slash.fill': 'star-half',
  'stop.fill': 'stop',
  'text.badge.checkmark': 'text',
  'textformat.abc': 'text',
  'trash.fill': 'trash',
  'tray.fill': 'file-tray',
  'trophy.fill': 'trophy',
  'video.fill': 'videocam',
  'video.slash.fill': 'videocam-off',
  waveform: 'pulse',
  'wrench.and.screwdriver.fill': 'construct',
  xmark: 'close',
  'xmark.circle.fill': 'close-circle',
};

export function SymbolView({ name, size = 24, tintColor, color, style }: SymbolViewProps) {
  return (
    <Ionicons
      name={symbolMap[name] ?? 'ellipse'}
      size={size}
      color={tintColor ?? color ?? '#111827'}
      style={style}
    />
  );
}
