import fs from 'fs';
import path from 'path';
import * as avro from 'avsc';
import { test, expect } from '@playwright/test';

const schemaPath = path.resolve(__dirname, '../../schemas/sepa-payment-event.avsc');
const rawSchema = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));
const paymentEventType = avro.Type.forSchema(rawSchema);

test.describe('Kafka Producer/Consumer Avro Contract Validation', () => {
  test('should serialize and deserialize a valid SEPA Instant Kafka event', () => {
    const validProducerEvent = {
      eventId: 'evt-9f8e7d6c-5b4a',
      correlationId: 'corr-12345-eu-sepa',
      amountCents: 250000, // €2,500.00
      currency: 'EUR',
      status: 'INITIATED',
      timestampEpochMs: Date.now(),
    };

    // 1. Validate producer payload against Avro Schema Registry contract
    const isValid = paymentEventType.isValid(validProducerEvent);
    expect(isValid, 'Producer payload failed Avro schema validation').toBe(true);

    // 2. Verify binary Avro wire-format roundtrip for downstream consumers
    const avroBuffer = paymentEventType.toBuffer(validProducerEvent);
    const decodedConsumerEvent = paymentEventType.fromBuffer(avroBuffer);

    expect(decodedConsumerEvent.eventId).toBe(validProducerEvent.eventId);
    expect(decodedConsumerEvent.currency).toBe('EUR');
    expect(decodedConsumerEvent.amountCents).toBe(250000);
  });

  test('should reject breaking schema changes (invalid currency enum or missing fields)', () => {
    const breakingProducerEvent = {
      eventId: 'evt-broken-001',
      correlationId: 'corr-99999',
      amountCents: 10000,
      currency: 'USD', // Breaking change: USD is not permitted in European SEPA schema
      status: 'INITIATED',
      timestampEpochMs: Date.now(),
    };

    expect(paymentEventType.isValid(breakingProducerEvent)).toBe(false);
  });
});
