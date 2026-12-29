import { useIsFocused } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, PanResponder } from "react-native";
import { createPuppet, type Beats } from "./puppet";

/** A finger that moves less than this is a tap. */
const TAP_MOVE = 6;

/** Moves the figure and lets people play with it. `onRep` is called for each rep that they make it do. */
export function usePuppet(beats: Beats, onRep?: () => void) {
  const focused = useIsFocused();
  const [puppet] = useState(createPuppet);
  const [depth, setDepth] = useState(0);
  const [still, setStill] = useState(false);
  const onRepRef = useRef(onRep);
  useEffect(() => {
    onRepRef.current = onRep;
  }, [onRep]);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setStill);
    const listener = AccessibilityInfo.addEventListener("reduceMotionChanged", setStill);
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (!focused) return;
    let raf = requestAnimationFrame(function tick() {
      const next = puppet.step(Date.now(), beats, still);
      setDepth(next.depth);
      if (next.rep) onRepRef.current?.();
      raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [focused, still, beats, puppet]);

  const [responder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      // A scroll view around the figure must not take the finger away.
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, { dy }) => puppet.pull(dy),
      onPanResponderRelease: (_, { dx, dy }) => (Math.hypot(dx, dy) < TAP_MOVE ? puppet.tap(Date.now()) : puppet.release()),
      onPanResponderTerminate: () => puppet.release(),
    }),
  );

  return { depth, handlers: responder.panHandlers };
}
