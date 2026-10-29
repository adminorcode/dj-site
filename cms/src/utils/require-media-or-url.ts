import { errors } from '@strapi/utils';

type Pair = { media: string; url: string; label: string };
type Data = Record<string, unknown>;

const { ApplicationError } = errors;

function hasUrl(value: unknown): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

function hasMedia(value: unknown): boolean {
  if (value === null || value === undefined || value === false) return false;
  if (typeof value === 'string' || typeof value === 'number') return true;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value !== 'object') return false;

  const relation = value as Record<string, unknown>;
  if (Array.isArray(relation.set)) return relation.set.length > 0;
  if (Array.isArray(relation.connect) && relation.connect.length > 0) return true;
  if (relation.disconnect === true || Array.isArray(relation.disconnect)) return false;
  return Object.keys(relation).length > 0;
}

function validate(data: Data, pairs: Pair[]) {
  for (const pair of pairs) {
    if (!hasMedia(data[pair.media]) && !hasUrl(data[pair.url])) {
      throw new ApplicationError(pair.label + ' requires an uploaded media item or an external URL.');
    }
  }
}

export function requireMediaOrUrl(uid: string, pairs: Pair[]) {
  return {
    async beforeCreate(event: { params: { data: Data } }) {
      validate(event.params.data, pairs);
    },
    async beforeUpdate(event: { params: { data: Data; where: Data } }) {
      const populate = pairs.map((pair) => pair.media);
      const current = await strapi.db.query(uid as never).findOne({
        where: event.params.where,
        populate,
      } as never);
      validate({ ...(current as Data | null), ...event.params.data }, pairs);
    },
  };
}