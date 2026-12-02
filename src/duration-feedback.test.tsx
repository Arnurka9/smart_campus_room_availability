import { describe, expect, test } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from '@/App';
import { ROOMS } from '@/data';
import { checkAvailability, validateInterval } from '@/utils';

const NOW = 600; // 10:00 AM fixed campus time
const FREE_ROOM = ROOMS.find((r) => r.id === 'art-5')!;
const ENG_ROOM = ROOMS.find((r) => r.id === 'eng-101')!;
const BLOCKED_ROOM = ROOMS.find((r) => r.id === 'sci-204')!;

describe('Duration validation feedback regression (Issues #1 & #2)', () => {
  test('0-minute interval is rejected as invalid-interval without too-long', () => {
    const result = checkAvailability(FREE_ROOM, 660, 660, NOW);
    expect(result.available).toBe(false);
    expect(result.issues.map((i) => i.code)).toEqual(['invalid-interval']);
  });

  test('120-minute interval (boundary) is accepted with zero issues', () => {
    const result = checkAvailability(FREE_ROOM, 660, 780, NOW);
    expect(result.available).toBe(true);
    expect(result.issues).toEqual([]);
  });

  test('121-minute interval is rejected with actionable singular excess message', () => {
    const issues = validateInterval(660, 781, NOW);
    expect(issues).toEqual([
      {
        code: 'too-long',
        message:
          'Maximum booking duration is 120 minutes (2 hours). Your request is 121 minutes (1 minute over the limit) — please shorten the interval to 120 minutes or less.',
      },
    ]);

    const result = checkAvailability(FREE_ROOM, 660, 781, NOW);
    expect(result.available).toBe(false);
    expect(result.issues).toEqual(issues);
  });

  test('150-minute interval uses pluralized excess wording', () => {
    const issues = validateInterval(660, 810, NOW);
    expect(issues).toHaveLength(1);
    expect(issues[0].code).toBe('too-long');
    expect(issues[0].message).toBe(
      'Maximum booking duration is 120 minutes (2 hours). Your request is 150 minutes (30 minutes over the limit) — please shorten the interval to 120 minutes or less.',
    );
  });

  test('UI displays improved 121-minute validation message on Check Availability', () => {
    render(<App />);

    fireEvent.click(screen.getByText(FREE_ROOM.name));
    fireEvent.change(screen.getByLabelText('Start'), { target: { value: '11:00' } });
    fireEvent.change(screen.getByLabelText('End'), { target: { value: '13:01' } });
    fireEvent.click(screen.getByRole('button', { name: /Check Availability/i }));

    expect(screen.getByText('Unavailable')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Maximum booking duration is 120 minutes (2 hours). Your request is 121 minutes (1 minute over the limit) — please shorten the interval to 120 minutes or less.',
      ),
    ).toBeInTheDocument();
  });
});

describe('Regression retest: overlap, blocked room, adjacent intervals, and immutability', () => {
  test('overlapping booking is rejected with overlap issue', () => {
    // Engineering Hall 101 has Physics Lab from 780 (1:00 PM) to 870 (2:30 PM)
    const result = checkAvailability(ENG_ROOM, 750, 810, NOW);
    expect(result.available).toBe(false);
    expect(result.issues.map((i) => i.code)).toEqual(['overlap']);
    expect(result.conflict?.id).toBe('b2');
  });

  test('blocked room is rejected with room-blocked issue', () => {
    const result = checkAvailability(BLOCKED_ROOM, 660, 720, NOW);
    expect(result.available).toBe(false);
    expect(result.issues.map((i) => i.code)).toEqual(['room-blocked']);
  });

  test('adjacent intervals touching an existing booking at endpoints are allowed', () => {
    // Touching before Physics Lab (780–870): 11:00–1:00 PM (660–780, 120 min)
    const before = checkAvailability(ENG_ROOM, 660, 780, NOW);
    expect(before.available).toBe(true);
    expect(before.issues).toEqual([]);

    // Touching after Physics Lab (780–870): 2:30–3:30 PM (870–930, 60 min)
    const after = checkAvailability(ENG_ROOM, 870, 930, NOW);
    expect(after.available).toBe(true);
    expect(after.issues).toEqual([]);
  });

  test('existing ROOMS fixture bookings remain unchanged across all checks', () => {
    const snapshot = JSON.parse(JSON.stringify(ROOMS));

    checkAvailability(FREE_ROOM, 660, 660, NOW); // 0 min
    checkAvailability(FREE_ROOM, 660, 780, NOW); // 120 min
    checkAvailability(FREE_ROOM, 660, 781, NOW); // 121 min
    checkAvailability(ENG_ROOM, 750, 810, NOW); // overlap
    checkAvailability(ENG_ROOM, 870, 930, NOW); // adjacent
    checkAvailability(BLOCKED_ROOM, 660, 720, NOW); // blocked

    expect(ROOMS).toEqual(snapshot);
  });
});
