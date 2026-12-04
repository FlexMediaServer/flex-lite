import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Metadata } from '../dto/Metadata.entity.js';
import { hasAired } from './aired.js';

const episode = (originallyAvailableAt?: string) => ({ originallyAvailableAt }) as Metadata;

describe('hasAired', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('shows items with no air date', () => {
		vi.setSystemTime(new Date(2026, 0, 1, 12));
		expect(hasAired(episode(undefined))).toBe(true);
	});

	it('judges the air date by the local calendar day, not the UTC day', () => {
		//8pm on 3 Dec local time. In UTC it is already 4 Dec, but the local day is still 3 Dec.
		vi.setSystemTime(new Date(2026, 11, 3, 20));

		expect(hasAired(episode('2026-12-03'))).toBe(true);
		expect(hasAired(episode('2026-12-04'))).toBe(false);
	});

	it('releases an episode from local midnight of its air date', () => {
		vi.setSystemTime(new Date(2026, 11, 3, 23, 59, 59));
		expect(hasAired(episode('2026-12-04'))).toBe(false);

		vi.setSystemTime(new Date(2026, 11, 4, 0, 0, 0));
		expect(hasAired(episode('2026-12-04'))).toBe(true);
	});

	it('keeps items with a past air date visible', () => {
		vi.setSystemTime(new Date(2026, 11, 3, 20));
		expect(hasAired(episode('2001-05-03'))).toBe(true);
	});
});
