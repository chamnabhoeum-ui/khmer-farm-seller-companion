import { useRef } from 'react';
import { View, Text, Animated, PanResponder, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/ThemeContext';

const ACTION_WIDTH = 88;

export default function SwipeToDelete({ children, onDelete, label }) {
  const { colors } = useTheme();
  const x = useRef(new Animated.Value(0)).current;
  const open = useRef(false);

  function settle(toValue) {
    open.current = toValue !== 0;
    Animated.spring(x, { toValue, useNativeDriver: false, bounciness: 0 }).start();
  }

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderMove: (_, g) => {
        const base = open.current ? -ACTION_WIDTH : 0;
        x.setValue(Math.min(0, Math.max(-ACTION_WIDTH * 1.4, base + g.dx)));
      },
      onPanResponderRelease: (_, g) => {
        const base = open.current ? -ACTION_WIDTH : 0;
        settle(base + g.dx < -ACTION_WIDTH / 2 ? -ACTION_WIDTH : 0);
      },
      onPanResponderTerminate: () => settle(open.current ? -ACTION_WIDTH : 0),
    })
  ).current;

  const actionOpacity = x.interpolate({ inputRange: [-24, 0], outputRange: [1, 0], extrapolate: 'clamp' });

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.action, { backgroundColor: colors.danger, opacity: actionOpacity }]}>
        <Pressable
          onPress={() => {
            settle(0);
            onDelete();
          }}
          style={styles.actionBtn}
        >
          <Ionicons name="trash-outline" size={22} color="#FFFFFF" />
          <Text style={styles.actionText}>{label}</Text>
        </Pressable>
      </Animated.View>
      <Animated.View style={{ transform: [{ translateX: x }] }} {...pan.panHandlers}>
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 16 },
  action: { position: 'absolute', right: 0, top: 0, bottom: 0, width: ACTION_WIDTH, borderRadius: 16 },
  actionBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 },
  actionText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
});