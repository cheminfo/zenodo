/**
 * What a share link lets its holder do: `view` reads a record, even a
 * restricted one, `preview` also reads its draft, `edit` changes it.
 */
export type ZenodoAccessLinkPermission = 'view' | 'preview' | 'edit';

/**
 * A share link of a record: whoever holds its token reads the record without
 * signing in, by adding `?token=…` to the record's page or API address.
 */
export interface ZenodoAccessLink {
  /**
   * The id of the link.
   */
  id: string;
  /**
   * The secret the link is opened with.
   */
  token: string;
  /**
   * What the link lets its holder do.
   */
  permission: ZenodoAccessLinkPermission;
  /**
   * Who the link is for, as its owner wrote it.
   * @default undefined
   */
  description?: string;
  /**
   * The date the link stops working, `YYYY-MM-DD`.
   * @default null — it never expires
   */
  expires_at?: string | null;
  /**
   * When the link was created, ISO 8601.
   */
  created_at: string;
}

/**
 * A share link to create.
 */
export interface CreateAccessLinkOptions {
  /**
   * What the link lets its holder do.
   * @default 'preview'
   */
  permission?: ZenodoAccessLinkPermission;
  /**
   * Who the link is for.
   * @default undefined
   */
  description?: string;
  /**
   * The date the link stops working, `YYYY-MM-DD`.
   * @default undefined — it never expires
   */
  expiresAt?: string;
}
