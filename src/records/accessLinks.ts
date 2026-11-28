import type { Zenodo } from '../Zenodo.ts';
import { fetchZenodo } from '../fetchZenodo.ts';

import type {
  CreateAccessLinkOptions,
  ZenodoAccessLink,
} from './AccessLinkType.ts';
import type { Identifier } from './RecordType.ts';

/**
 * List the share links of a record. Zenodo keeps them for the record and all
 * its versions.
 * @param zenodo - The connection, as the record's owner
 * @param recordId - The id of the record or of its draft
 * @returns The links, their tokens included
 */
export async function listAccessLinks(
  zenodo: Zenodo,
  recordId: Identifier,
): Promise<ZenodoAccessLink[]> {
  const response = await fetchZenodo(zenodo, {
    route: `records/${recordId}/access/links`,
  });
  const links = (await response.json()) as {
    hits: { hits: ZenodoAccessLink[] };
  };
  return links.hits.hits;
}

/**
 * Create a share link of a record, such as the one a draft is sent to the
 * referees of a paper with.
 * @param zenodo - The connection, as the record's owner
 * @param recordId - The id of the record or of its draft
 * @param options - What the link allows, who it is for, when it expires
 * @returns The link, with its token
 */
export async function createAccessLink(
  zenodo: Zenodo,
  recordId: Identifier,
  options: CreateAccessLinkOptions = {},
): Promise<ZenodoAccessLink> {
  const { permission = 'preview', description, expiresAt } = options;
  const body: {
    permission: string;
    description?: string;
    expires_at?: string;
  } = { permission };
  if (description !== undefined) body.description = description;
  if (expiresAt !== undefined) body.expires_at = expiresAt;
  const response = await fetchZenodo(zenodo, {
    route: `records/${recordId}/access/links`,
    method: 'POST',
    body: JSON.stringify(body),
    contentType: 'application/json',
    expectedStatus: 201,
  });
  return (await response.json()) as ZenodoAccessLink;
}
