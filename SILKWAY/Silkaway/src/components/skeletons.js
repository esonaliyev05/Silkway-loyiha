import { useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radius } from '../theme';
import { useLoop } from './motion';
import { Card, Screen, styles } from './ui';

const EASE = Easing.inOut(Easing.ease);

/** Yaltirab o'tadigan kulrang to'rtburchak */
export const Bone = ({ width = '100%', height = 12, round = 7, style }) => {
  const [measured, setMeasured] = useState(0);
  const shine = useLoop(1300, { easing: EASE });
  const translateX = shine.interpolate({ inputRange: [0, 1], outputRange: [-measured, measured] });
  return (
    <View
      onLayout={(e) => setMeasured(e.nativeEvent.layout.width)}
      style={[{ width, height, borderRadius: round, backgroundColor: '#E5EAF1', overflow: 'hidden' }, style]}
    >
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX }] }]}>
        <LinearGradient colors={['#E5EAF100', '#F8FAFC', '#E5EAF100']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={{ flex: 1 }} />
      </Animated.View>
    </View>
  );
};

const times = (n, render) => Array.from({ length: n }, (_, i) => render(i));

/** ProductCard bilan bir xil o'lchamda */
export const ProductCardSkeleton = ({ style }) => (
  <View style={[styles.card, { padding: 0, gap: 0, overflow: 'hidden' }, style]}>
    <Bone height="auto" round={0} style={{ aspectRatio: 1 }} />
    <View style={{ padding: 10, gap: 8 }}>
      <Bone width="40%" height={9} />
      <Bone height={12} />
      <Bone width="70%" height={12} />
      <View style={[styles.row, { justifyContent: 'space-between' }]}><Bone width="34%" height={10} /><Bone width="28%" height={18} /></View>
      <Bone width="62%" height={16} />
      <Bone height={40} round={radius.md} />
    </View>
  </View>
);

export const ProductGridSkeleton = ({ count = 4 }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
    {times(count, (i) => <ProductCardSkeleton key={i} style={{ width: '47%', flexGrow: 1 }} />)}
  </View>
);

export const CategorySkeleton = () => (
  <View style={[styles.row, { gap: 14 }]}>
    {times(5, (i) => <View key={i} style={{ alignItems: 'center', gap: 8 }}><Bone width={60} height={60} round={radius.lg} /><Bone width={50} height={9} /></View>)}
  </View>
);

export const ProductDetailSkeleton = () => (
  <View style={{ flex: 1, backgroundColor: colors.background }}>
    <Bone height="auto" round={0} style={{ aspectRatio: 1.15 }} />
    <View style={{ padding: 16, gap: 14, marginTop: -24, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, backgroundColor: colors.background }}>
      <Card><Bone width="90%" height={18} /><Bone width="55%" height={18} /><Bone width="45%" height={20} /><Bone width="50%" height={26} /></Card>
      <Card><Bone width="24%" height={12} /><View style={styles.row}>{times(3, (i) => <Bone key={i} width={76} height={36} round={11} />)}</View></Card>
      <Card>{times(3, (i) => <View key={i} style={[styles.row, { justifyContent: 'space-between' }]}><Bone width="30%" /><Bone width="38%" /></View>)}</Card>
    </View>
  </View>
);

export const OrderCardSkeleton = () => (
  <Card>
    <View style={[styles.row, { justifyContent: 'space-between' }]}>
      <View style={{ gap: 7, flex: 1 }}><Bone width="38%" height={15} /><Bone width="26%" height={10} /></View>
      <Bone width={104} height={22} />
    </View>
    <Bone height={5} round={3} />
    <View style={styles.row}><Bone width={48} height={48} round={12} /><View style={{ flex: 1, gap: 7 }}><Bone width="85%" /><Bone width="55%" /></View></View>
    <View style={[styles.row, { justifyContent: 'space-between' }]}><Bone width="26%" height={13} /><Bone width="36%" height={15} /></View>
  </Card>
);

export const CartItemSkeleton = () => (
  <Card style={{ flexDirection: 'row' }}>
    <Bone width={84} height={84} round={radius.md} />
    <View style={{ flex: 1, gap: 9 }}><Bone width="90%" height={13} /><Bone width="50%" height={10} /><Bone width="45%" height={15} /><Bone width="60%" height={30} round={11} /></View>
  </Card>
);

export const ListSkeleton = ({ item: Item, count = 3 }) => <View style={{ padding: 16, gap: 12 }}>{times(count, (i) => <Item key={i} />)}</View>;

export const TrackingSkeleton = () => (
  <>
    <Card><View style={[styles.row, { justifyContent: 'space-between' }]}><Bone width="34%" height={18} /><Bone width="30%" height={22} /></View><Bone height={8} round={4} /><Bone width="70%" /><Bone width="55%" /></Card>
    <Card>{times(5, (i) => <View key={i} style={[styles.row, { gap: 12, paddingVertical: 8 }]}><Bone width={30} height={30} round={15} /><View style={{ flex: 1, gap: 7 }}><Bone width="45%" height={13} /><Bone width="70%" height={10} /></View></View>)}</Card>
  </>
);

export const ProfileSkeleton = () => (
  <Screen>
    <Card><View style={[styles.row, { gap: 14 }]}><Bone width={60} height={60} round={radius.lg} /><View style={{ flex: 1, gap: 8 }}><Bone width="60%" height={16} /><Bone width="45%" height={11} /></View></View></Card>
    <Card>{times(3, (i) => <View key={i} style={[styles.row, { gap: 12, height: 44 }]}><Bone width={36} height={36} round={11} /><Bone width="50%" height={13} /></View>)}</Card>
    <Card><Bone width="35%" height={15} /><Bone height={46} round={radius.md} /><Bone height={48} round={radius.md} /></Card>
  </Screen>
);

export const SellerSkeleton = () => (
  <>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {times(6, (i) => <Card key={i} style={{ width: '47%', flexGrow: 1 }}><Bone width={34} height={34} round={11} /><Bone width="60%" height={10} /><Bone width="75%" height={16} /></Card>)}
    </View>
    <Card><Bone width="50%" height={15} /><Bone /><Bone /></Card>
  </>
);

export const FormSkeleton = () => (
  <Screen>
    {times(2, (n) => <Card key={n}>{times(3, (i) => <View key={i} style={{ gap: 7 }}><Bone width="35%" height={11} /><Bone height={46} round={radius.md} /></View>)}</Card>)}
  </Screen>
);
