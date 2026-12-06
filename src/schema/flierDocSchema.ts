import { BackgroundStyle } from '../enums/BackgroundStyle';
import { BodySection } from '../enums/BodySection';
import { FontSetId } from '../enums/FontSetId';
import { FormatId } from '../enums/FormatId';
import { LayoutId } from '../enums/LayoutId';
import { PaletteId } from '../enums/PaletteId';
import { PaletteTone } from '../enums/PaletteTone';
import { COLOUR_PATTERN } from '../colour';
import { PictureAnchor } from '../enums/PictureAnchor';
import type { JsonSchema } from './jsonSchemaTypes';
import { lineStylesSchema, lineTiesSchema, textShadowSchema } from './lineStyleSchema';
import { headerTuningSchema, overlapSchema, rowsSchema } from './rowsSchema';

const SHORT = 60;
const LINE = 120;
const MAX_LINES = 6;
const MAX_ROWS = 6;
const MAX_ITEMS = 8;
const MAX_PRICES = 4;
const MAX_VENUE = 3;
const MIN_SCALE = 0.3;
const MAX_HEADER_GAP = 200;
const MIN_DATE_SCALE = 0.5;
const MAX_DATE_SCALE = 2;
const MAX_SECTIONS = 6;

const text = (maxLength: number): JsonSchema => ({ type: 'string', minLength: 1, maxLength });

const scheduleRow: JsonSchema = {
  type: 'object',
  required: ['label', 'time'],
  additionalProperties: false,
  properties: { label: text(SHORT), time: text(SHORT) },
};

const scheduleList: JsonSchema = { type: 'array', items: scheduleRow, minItems: 1, maxItems: MAX_ROWS };

const blocks: JsonSchema = {
  type: 'object',
  required: ['title'],
  additionalProperties: false,
  properties: {
    title: text(SHORT),
    titleBottom: text(SHORT),
    script: text(SHORT),
    venue: { type: 'array', items: text(SHORT), minItems: 1, maxItems: MAX_VENUE },
    schedule: scheduleList,
    prices: {
      type: 'array',
      minItems: 1,
      maxItems: MAX_PRICES,
      items: {
        type: 'object',
        required: ['amount', 'label'],
        additionalProperties: false,
        properties: { amount: text(SHORT), label: text(SHORT) },
      },
    },
    includes: {
      type: 'object',
      required: ['heading', 'items'],
      additionalProperties: false,
      properties: { heading: text(SHORT), items: { type: 'array', items: text(LINE), minItems: 1, maxItems: MAX_ROWS } },
    },
    footer: text(LINE),
    lines: { type: 'array', items: { type: 'string', maxLength: LINE }, maxItems: MAX_LINES },
  },
};

export const flierDocSchema: JsonSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://dloizides.com/schemas/flier-doc-v1.json',
  title: 'FlierDoc',
  description: 'One poster or wallpaper: format, layout, palette, fonts, picture slot and text blocks.',
  type: 'object',
  required: ['version', 'format', 'layout', 'palette', 'fonts', 'background', 'blocks'],
  additionalProperties: false,
  properties: {
    version: { const: 1 },
    format: { type: 'string', enum: Object.values(FormatId) },
    layout: { type: 'string', enum: Object.values(LayoutId) },
    palette: { type: 'string', enum: Object.values(PaletteId) },
    customPalette: {
      type: 'object',
      required: ['primary', 'accent'],
      additionalProperties: false,
      properties: {
        primary: { type: 'string', pattern: COLOUR_PATTERN },
        accent: { type: 'string', pattern: COLOUR_PATTERN },
        tone: { type: 'string', enum: Object.values(PaletteTone) },
      },
    },
    fonts: { type: 'string', enum: Object.values(FontSetId) },
    background: { type: 'string', enum: Object.values(BackgroundStyle) },
    picture: {
      type: 'object',
      required: ['imageId', 'anchor', 'scale'],
      additionalProperties: false,
      properties: {
        imageId: text(SHORT),
        anchor: { type: 'string', enum: Object.values(PictureAnchor) },
        scale: { type: 'number', minimum: MIN_SCALE, maximum: 1 },
        overlap: overlapSchema,
      },
    },
    logo: { type: 'object', required: ['imageId'], additionalProperties: false, properties: { imageId: text(SHORT) } },
    blocks,
    tuning: {
      type: 'object',
      additionalProperties: false,
      properties: {
        headerGap: { type: 'number', minimum: 0, maximum: MAX_HEADER_GAP },
        itemDateScale: { type: 'number', minimum: MIN_DATE_SCALE, maximum: MAX_DATE_SCALE },
        ...headerTuningSchema,
      },
    },
    lineStyles: lineStylesSchema,
    lineTies: lineTiesSchema,
    textShadow: textShadowSchema,
    rows: rowsSchema,
    bullets: { type: 'boolean' },
    sectionOrder: { type: 'array', maxItems: MAX_SECTIONS, items: { type: 'string', enum: Object.values(BodySection) } },
    items: {
      type: 'array',
      minItems: 1,
      maxItems: MAX_ITEMS,
      items: {
        type: 'object',
        required: ['date', 'schedule'],
        additionalProperties: false,
        properties: { date: text(SHORT), schedule: scheduleList, price: text(SHORT) },
      },
    },
  },
};
