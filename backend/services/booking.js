import Appointment, { ACTIVE_STATUSES } from '../models/Appointment.js';
import { getSettings } from './settings.js';

/** Offset (ms) of a time zone at a given instant. */
function tzOffset(epoch, timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
      .formatToParts(new Date(epoch)).map((p) => [p.type, p.value])
  );
  const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
  return asUtc - epoch;
}

/** Epoch for a wall-clock date ("YYYY-MM-DD") + time ("HH:mm") in a time zone. */
export function zonedEpoch(date, time, timeZone) {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  return guess - tzOffset(guess, timeZone);
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Returns { date, slots: [{ time, available }], reason? } */
export async function availabilityFor(date) {
  const { booking } = await getSettings();
  if (!booking?.enabled) return { date, slots: [], reason: 'Online booking is currently unavailable. Please contact us.' };
  if (!DATE_RE.test(date)) return { date, slots: [], reason: 'Invalid date' };

  const tz = booking.timezone || 'Asia/Kolkata';
  const noon = zonedEpoch(date, '12:00', tz);
  const weekday = new Date(noon + tzOffset(noon, tz)).getUTCDay();
  const now = Date.now();
  if (noon - now > (booking.maxDaysAhead || 45) * 86400000) return { date, slots: [], reason: 'This date is too far ahead' };
  if (!booking.workingDays.includes(weekday)) return { date, slots: [], reason: 'We are not available on this day' };
  if ((booking.blockedDates || []).includes(date)) return { date, slots: [], reason: 'We are not available on this date' };

  const taken = new Set((await Appointment.find({ date, status: { $in: ACTIVE_STATUSES } }).select('time').lean()).map((a) => a.time));
  const minStart = now + (booking.minNoticeHours ?? 24) * 3600000;
  const slots = [...booking.slots].sort().map((time) => ({
    time,
    available: !taken.has(time) && zonedEpoch(date, time, tz) >= minStart,
  }));
  return { date, timezone: tz, slotMinutes: booking.slotMinutes, slots };
}

export async function assertSlotAvailable(date, time, ignoreId) {
  const { slots, reason } = await availabilityFor(date);
  const slot = slots.find((s) => s.time === time);
  if (!slot) return reason || 'That time is not offered on this date';
  if (!slot.available) {
    if (ignoreId) {
      const own = await Appointment.exists({ _id: ignoreId, date, time });
      if (own) return null;
    }
    return 'That slot has just been taken or is too soon. Please choose another time.';
  }
  return null;
}
