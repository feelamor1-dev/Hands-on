import test from 'node:test';
import assert from 'node:assert/strict';
import { clean } from '../src/worker.js';
const ok = { key: '3f2b8c1e-9d4a-4c7b-8e21-0a1b2c3d4e5f', name: ' Ada Obi ', phone: '0803 123 4567', email: 'Ada@X.com', dept: 'CS', level: '200', track: 'Software', agree: true };
test('cleans a good record', () => { const { member } = clean(ok); assert.equal(member.name, 'Ada Obi'); assert.equal(member.phone, '+2348031234567'); assert.equal(member.email, 'ada@x.com'); });
test('every way of typing a number becomes the same one', () => { for (const phone of ['08031234567', '+234 803 123 4567', '234-803-123-4567']) assert.equal(clean({ ...ok, phone }).member.phone, '+2348031234567'); });
test('names the wrong field', () => { for (const [k, v] of [['name', ''], ['phone', '123'], ['email', 'x'], ['dept', ''], ['level', 5], ['agree', 'yes'], ['track', 'Magic']]) assert.equal(clean({ ...ok, [k]: v }).field, k); });
