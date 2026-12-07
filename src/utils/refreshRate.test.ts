import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampFrameDelta,
  computeParallaxOffsets,
  estimateHzFromDeltas,
  getMotionProfile,
  isNightTime,
  resolveSkyMode,
  snapRefreshRate,
} from './refreshRate';

test('snapRefreshRate snaps measured Hz to nearest standard display tier', () => {
  assert.equal(snapRefreshRate(59.94), 60);
  assert.equal(snapRefreshRate(74.8), 75);
  assert.equal(snapRefreshRate(89.7), 90);
  assert.equal(snapRefreshRate(119.8), 120);
  assert.equal(snapRefreshRate(143.9), 144);
  assert.equal(snapRefreshRate(164.5), 165);
  assert.equal(snapRefreshRate(239.7), 240);
  assert.equal(snapRefreshRate(30.1), 30);
  assert.equal(snapRefreshRate(Number.NaN), 60);
  assert.equal(snapRefreshRate(-10), 60);
});

test('estimateHzFromDeltas rejects single-frame GC spikes via median', () => {
  // 144Hz ~ 6.94ms per frame with two GC spike frames
  const deltas144 = [6.9, 7.0, 6.94, 42.0, 6.95, 6.92, 31.5, 6.94, 6.96, 6.91];
  assert.equal(estimateHzFromDeltas(deltas144), 144);

  // 120Hz ~ 8.33ms per frame
  const deltas120 = [8.3, 8.35, 8.32, 25.0, 8.34, 8.31, 8.33];
  assert.equal(estimateHzFromDeltas(deltas120), 120);

  // 60Hz ~ 16.67ms per frame
  const deltas60 = [16.6, 16.7, 16.65, 16.68, 38.0, 16.66];
  assert.equal(estimateHzFromDeltas(deltas60), 60);

  // 240Hz ~ 4.17ms per frame
  const deltas240 = [4.16, 4.17, 4.18, 4.15, 19.0, 4.17];
  assert.equal(estimateHzFromDeltas(deltas240), 240);
});

test('clampFrameDelta bounds extreme tab-switch and zero deltas safely', () => {
  assert.equal(clampFrameDelta(5000), 50);
  assert.equal(clampFrameDelta(0.05), 0.5);
  assert.equal(clampFrameDelta(6.94), 6.94);
  assert.equal(clampFrameDelta(Number.NaN), 16.667);
});

test('computeParallaxOffsets keeps identical real-world speed across 60Hz and 240Hz', () => {
  const layers = [
    { speedPxPerSec: 96, loopWidth: 1280 },
    { speedPxPerSec: 210, loopWidth: 1280 },
    { speedPxPerSec: 520, loopWidth: 1600 },
  ];

  // Simulate 1.0 second at 60Hz (60 steps of 1/60s)
  let offsets60 = [120, 180, 40];
  for (let i = 0; i < 60; i++) {
    offsets60 = computeParallaxOffsets(offsets60, 1 / 60, layers);
  }

  // Simulate 1.0 second at 240Hz (240 steps of 1/240s)
  let offsets240 = [120, 180, 40];
  for (let i = 0; i < 240; i++) {
    offsets240 = computeParallaxOffsets(offsets240, 1 / 240, layers);
  }

  for (let i = 0; i < layers.length; i++) {
    assert.ok(
      Math.abs(offsets60[i] - offsets240[i]) < 0.001,
      `Layer ${i} drifted between 60Hz (${offsets60[i]}) and 240Hz (${offsets240[i]})`
    );
  }

  // Exact modulo wrap test within normal frame delta
  const wrapped = computeParallaxOffsets([1278], 0.04, [{ speedPxPerSec: 200, loopWidth: 1280 }]);
  assert.ok(Math.abs(wrapped[0] - 6) < 0.001);

  // Extreme dtSec (> 0.05s) is clamped to 0.05s to prevent teleport jumps after tab switches
  const clampedJump = computeParallaxOffsets([100], 0.5, [{ speedPxPerSec: 200, loopWidth: 1280 }]);
  assert.ok(Math.abs(clampedJump[0] - 110) < 0.001);
});

test('getMotionProfile tightens transition cadence on higher refresh tiers', () => {
  const p60 = getMotionProfile(60);
  const p120 = getMotionProfile(120);
  const p240 = getMotionProfile(240);
  const p30 = getMotionProfile(30);

  assert.ok(p240.durationBaseMs < p120.durationBaseMs);
  assert.ok(p120.durationBaseMs < p60.durationBaseMs);
  assert.ok(p240.springStiffness > p60.springStiffness);
  assert.ok(p30.renderScale < 1);
  assert.equal(p120.renderScale, 1);
});

test('isNightTime and resolveSkyMode switch between day and moonlit night on local clock and query override', () => {
  const atHour = (h: number) => new Date(2026, 11, 7, h, 15, 0);
  assert.equal(isNightTime(atHour(0)), true);
  assert.equal(isNightTime(atHour(5)), true);
  assert.equal(isNightTime(atHour(6)), false);
  assert.equal(isNightTime(atHour(12)), false);
  assert.equal(isNightTime(atHour(17)), false);
  assert.equal(isNightTime(atHour(18)), true);
  assert.equal(isNightTime(atHour(21)), true);
  assert.equal(isNightTime(atHour(23)), true);

  assert.equal(resolveSkyMode('', atHour(12)), 'day');
  assert.equal(resolveSkyMode('', atHour(21)), 'night');
  assert.equal(resolveSkyMode('?sky=night', atHour(12)), 'night');
  assert.equal(resolveSkyMode('?sky=day', atHour(22)), 'day');
  assert.equal(resolveSkyMode('?sky=invalid', atHour(20)), 'night');
});

