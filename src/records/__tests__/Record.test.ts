/* eslint-disable no-await-in-loop */
import delay from 'delay';
import { FifoLogger } from 'fifo-logger';
import { afterEach, expect, test } from 'vitest';

import { DEFAULT_USER_AGENT, Zenodo } from '../../Zenodo.ts';
import { getConfig } from '../../__tests__/getConfig.ts';
import type { ZenodoMetadata } from '../RecordType.ts';

const config = getConfig();

afterEach(async () => {
  const zenodo = await Zenodo.create({
    host: 'sandbox.zenodo.org',
    accessToken: config.accessToken || '',
  });
  const records = await zenodo.listRecords();
  const existing = records.filter((d) => d.value.status !== 'published');
  for (const record of existing) {
    if (record.value.id !== undefined) {
      await zenodo.deleteRecord(record.value.id);
    }
  }
}, 50000);

test('createFiles with retry logic and failures', async () => {
  const logger = new FifoLogger();
  const zenodo = new Zenodo({
    host: 'sandbox.zenodo.org',
    accessToken: config.accessToken || '',
    logger,
  });

  const recordMetadata: ZenodoMetadata = {
    resource_type: { id: 'dataset' },
    description: 'test retry logic',
    title: 'test createFiles retry logic',
    rights: [
      {
        id: 'cc-by-4.0',
      },
    ],
    creators: [
      {
        person_or_org: {
          name: 'test',
          family_name: 'test',
          given_name: 'retry',
          type: 'personal',
          identifiers: [{ identifier: 'retry-test', scheme: 'orcid' }],
        },
      },
    ],
  };

  const record = await zenodo.createRecord(recordMetadata);

  const file1 = new File(['test content 1'], 'test1.txt', {
    type: 'text/plain',
  });
  const file2 = new File(['test content 2'], 'test2.txt', {
    type: 'text/plain',
  });

  const results = await record.uploadFiles([file1, file2]);

  expect(results).toHaveLength(2);
  expect(results[0]?.value.key).toBe('test1.txt');

  const files = await record.listFiles();

  expect(files).toHaveLength(2);
});

test('retrieveFile method', async () => {
  const logger = new FifoLogger();
  const zenodo = new Zenodo({
    host: 'sandbox.zenodo.org',
    accessToken: config.accessToken || '',
    logger,
  });

  const recordMetadata: ZenodoMetadata = {
    resource_type: { id: 'dataset' },
    description: 'test retry logic',
    title: 'test createFiles retry logic',
    rights: [
      {
        id: 'cc-by-4.0',
      },
    ],
    creators: [
      {
        person_or_org: {
          name: 'test',
          family_name: 'test',
          given_name: 'retry',
          type: 'personal',
          identifiers: [{ identifier: 'retry-test', scheme: 'orcid' }],
        },
      },
    ],
  };

  const record = await zenodo.createRecord(recordMetadata);

  const fileData = new File(['Hello, World!'], 'example.txt', {
    type: 'text/plain',
  });
  const createdFile = await record.uploadFiles([fileData]);

  // @ts-expect-error createdFile may be undefined
  expect(createdFile[0].value).toBeDefined();
  // @ts-expect-error createdFile may be undefined
  expect(createdFile[0].value.key).toBe('example.txt');

  // @ts-expect-error createdFile may be undefined
  const retrievedFile = await record.retrieveFile(createdFile[0].value.key);

  expect(retrievedFile.value.key).toBe('example.txt');
}, 10000);

test('update record metadata', async () => {
  const logger = new FifoLogger();
  const zenodo = new Zenodo({
    host: 'sandbox.zenodo.org',
    accessToken: config.accessToken || '',
    logger,
  });

  const recordMetadata: ZenodoMetadata = {
    resource_type: { id: 'dataset' },
    description: 'test retry logic',
    title: 'test createFiles retry logic',
    rights: [
      {
        id: 'cc-by-4.0',
      },
    ],
    creators: [
      {
        person_or_org: {
          name: 'test',
          family_name: 'test',
          given_name: 'retry',
          type: 'personal',
          identifiers: [{ identifier: 'retry-test', scheme: 'orcid' }],
        },
      },
    ],
  };

  const record = await zenodo.createRecord(recordMetadata);

  const updatedMetadata: ZenodoMetadata = {
    ...recordMetadata,
    description: 'updated description',
    title: 'updated title',
  };

  const updatedRecord = await record.update(updatedMetadata);

  expect(updatedRecord.value.metadata?.description).toBe('updated description');
  expect(updatedRecord.value.metadata?.title).toBe('updated title');
  expect(Number(updatedRecord.value.id)).toStrictEqual(Number(record.value.id));
}, 10000);

test.todo('newVersion method', async () => {
  const logger = new FifoLogger();
  const zenodo = new Zenodo({
    host: 'sandbox.zenodo.org',
    accessToken: config.accessToken || '',
    logger,
  });

  const recordMetadata: ZenodoMetadata = {
    resource_type: { id: 'dataset' },
    description: 'test retry logic',
    title: 'test createFiles retry logic',
    rights: [
      {
        id: 'cc-by-4.0',
      },
    ],
    creators: [
      {
        person_or_org: {
          name: 'test',
          family_name: 'test',
          given_name: 'retry',
          type: 'personal',
          identifiers: [{ identifier: 'retry-test', scheme: 'orcid' }],
        },
      },
    ],
  };

  const record = await zenodo.createRecord(recordMetadata);

  const fileData = new File(['Hello, World!'], 'example.txt', {
    type: 'text/plain',
  });
  await record.uploadFiles([fileData]);

  const publishedRecord = await record.publish();

  expect(publishedRecord.value.status).toBe('published');

  const newVersion = await publishedRecord.newVersion();

  expect(newVersion.value.id).not.toBe(record.value.id);
  expect(newVersion.value.status).toBe('unsubmitted');

  expect(newVersion.value.metadata?.publication_date).toBeDefined();
  expect(newVersion.value.metadata?.publication_date).toMatch(
    /^\d{4}-\d{2}-\d{2}$/,
  );
});

test.todo('submitForReview without URL', async () => {
  const logger = new FifoLogger();
  const zenodo = new Zenodo({
    host: 'sandbox.zenodo.org',
    accessToken: config.accessToken || '',
    logger,
  });

  const recordMetadata: ZenodoMetadata = {
    resource_type: { id: 'dataset' },
    description: 'test retry logic',
    title: 'test createFiles retry logic',
    rights: [
      {
        id: 'cc-by-4.0',
      },
    ],
    creators: [
      {
        person_or_org: {
          name: 'test',
          family_name: 'test',
          given_name: 'retry',
          type: 'personal',
          identifiers: [{ identifier: 'retry-test', scheme: 'orcid' }],
        },
      },
    ],
  };

  const record = await zenodo.createRecord(recordMetadata);

  const fileData = new File(['Hello, World!'], 'example.txt', {
    type: 'text/plain',
  });
  await record.uploadFiles([fileData]);

  const review = await record.submitForReview();

  expect(review).toBeDefined();
  expect(review.topic?.record).toBe(String(record.value.id));
});

test.todo('submitForReview with URL', async () => {
  const logger = new FifoLogger();
  const zenodo = new Zenodo({
    host: 'sandbox.zenodo.org',
    accessToken: config.accessToken || '',
    logger,
  });

  const recordMetadata: ZenodoMetadata = {
    resource_type: { id: 'dataset' },
    description: 'test retry logic',
    title: 'test createFiles retry logic',
    rights: [
      {
        id: 'cc-by-4.0',
      },
    ],
    creators: [
      {
        person_or_org: {
          name: 'test',
          family_name: 'test',
          given_name: 'retry',
          type: 'personal',
          identifiers: [{ identifier: 'retry-test', scheme: 'orcid' }],
        },
      },
    ],
  };

  const record = await zenodo.createRecord(recordMetadata);

  const fileData = new File(['Hello, World!'], 'example.txt', {
    type: 'text/plain',
  });
  await record.uploadFiles([fileData]);

  const reviewWithoutUrl = await record.submitForReview();

  const submitUrl = reviewWithoutUrl.links?.actions?.submit;

  expect(submitUrl).toBeDefined();

  const reviewWithUrl = await record.submitForReview(submitUrl);

  expect(reviewWithUrl).toBeDefined();
});

test('deleteFile method', async () => {
  const logger = new FifoLogger();
  const zenodo = new Zenodo({
    host: 'sandbox.zenodo.org',
    accessToken: config.accessToken || '',
    logger,
  });

  const recordMetadata: ZenodoMetadata = {
    resource_type: { id: 'dataset' },
    description: 'test retry logic',
    title: 'test createFiles retry logic',
    rights: [
      {
        id: 'cc-by-4.0',
      },
    ],
    creators: [
      {
        person_or_org: {
          name: 'test',
          family_name: 'test',
          given_name: 'retry',
          type: 'personal',
          identifiers: [{ identifier: 'retry-test', scheme: 'orcid' }],
        },
      },
    ],
  };

  const record = await zenodo.createRecord(recordMetadata);

  const fileData = new File(['Hello, World!'], 'example.txt', {
    type: 'text/plain',
  });
  const createdFile = await record.uploadFiles([fileData]);

  // @ts-expect-error createdFile may be undefined
  expect(createdFile[0].value).toBeDefined();
  // @ts-expect-error createdFile may be undefined
  expect(createdFile[0].value.key).toBe('example.txt');

  let files = await record.listFiles();

  expect(files).toHaveLength(1);

  // @ts-expect-error createdFile may be undefined
  await record.deleteFile(createdFile[0].value.key);

  files = await record.listFiles();

  expect(files).toHaveLength(0);

  const file1 = new File(['test content 1'], 'test1.txt', {
    type: 'text/plain',
  });
  const file2 = new File(['test content 2'], 'test2.txt', {
    type: 'text/plain',
  });
  await record.uploadFiles([file1, file2]);
  files = await record.listFiles();

  expect(files).toHaveLength(2);

  await record.deleteFiles([file1.name, file2.name]);
  files = await record.listFiles();

  expect(files).toHaveLength(0);
}, 10000);

test('createFilesAsZip method', async () => {
  const logger = new FifoLogger();
  const zenodo = new Zenodo({
    host: 'sandbox.zenodo.org',
    accessToken: config.accessToken || '',
    logger,
  });

  const recordMetadata: ZenodoMetadata = {
    resource_type: { id: 'dataset' },
    description: 'test retry logic',
    title: 'test createFiles retry logic',
    rights: [
      {
        id: 'cc-by-4.0',
      },
    ],
    creators: [
      {
        person_or_org: {
          name: 'test',
          family_name: 'test',
          given_name: 'retry',
          type: 'personal',
          identifiers: [{ identifier: 'retry-test', scheme: 'orcid' }],
        },
      },
    ],
  };

  const record = await zenodo.createRecord(recordMetadata);

  const file1 = new File(['content 1'], 'file1.txt', { type: 'text/plain' });
  const file2 = new File(['content 2'], 'file2.txt', { type: 'text/plain' });

  const results = await record.uploadFilesAsZip(
    [file1, file2],
    'custom-archive',
  );

  expect(results).toHaveLength(1);
  expect(results[0]?.value.key).toBe('custom-archive.zip');

  const files = await record.listFiles();

  expect(files).toHaveLength(1);
  expect(files[0]?.value.key).toBe('custom-archive.zip');
});

test('basic record manipulations', async () => {
  const logger = new FifoLogger();
  const zenodo = new Zenodo({
    host: 'sandbox.zenodo.org',
    accessToken: config.accessToken || '',
    logger,
  });

  const recordMetadata: ZenodoMetadata = {
    resource_type: { id: 'dataset' },
    description: 'test retry logic',
    title: 'test createFiles retry logic',
    rights: [
      {
        id: 'cc-by-4.0',
      },
    ],
    creators: [
      {
        person_or_org: {
          name: 'test',
          family_name: 'test',
          given_name: 'retry',
          type: 'personal',
          identifiers: [{ identifier: 'retry-test', scheme: 'orcid' }],
        },
      },
    ],
  };

  const record = await zenodo.createRecord(recordMetadata);
  const firstFileData = new File(['Hello, damned world!'], 'example.txt', {
    type: 'text/plain',
  });
  await record.uploadFiles([firstFileData]);
  await delay(1000);

  const secondFileData = new File(['Goodbye, world!'], 'example2.txt', {
    type: 'text/plain',
  });
  const thirdFileData = new File(['Hello, world 3!'], 'example3.txt', {
    type: 'text/plain',
  });
  await record.uploadFiles([secondFileData, thirdFileData]);

  const fourthFileData = new File(['Hello, world 4!'], 'example4.txt', {
    type: 'text/plain',
  });
  await record.uploadFilesAsZip([fourthFileData], 'example4');

  const files = await record.listFiles();

  expect(files).toHaveLength(4);

  await record.deleteAllFiles();
  const emptyFiles = await record.listFiles();

  expect(emptyFiles).toHaveLength(0);

  // eslint-disable-next-line vitest/no-conditional-in-test
  if (
    typeof record.value.id === 'string' ||
    typeof record.value.id === 'number'
  ) {
    await zenodo.deleteRecord(record.value.id);
  } else {
    throw new Error('Record ID is undefined');
  }

  const logs = logger.getLogs();

  expect(logs.length).toBeGreaterThanOrEqual(10);
}, 10000);

test('add to community', async () => {
  const logger = new FifoLogger();
  const zenodo = new Zenodo({
    host: 'sandbox.zenodo.org',
    accessToken: config.accessToken || '',
    logger,
  });
  const recordMetadata: ZenodoMetadata = {
    resource_type: { id: 'dataset' },
    description: 'test retry logic',
    title: 'test createFiles retry logic',
    rights: [
      {
        id: 'cc-by-4.0',
      },
    ],
    creators: [
      {
        person_or_org: {
          name: 'test',
          family_name: 'test',
          given_name: 'retry',
          type: 'personal',
          identifiers: [{ identifier: 'retry-test', scheme: 'orcid' }],
        },
      },
    ],
  };
  const record = await zenodo.createRecord(recordMetadata);
  const firstFileData = new File(['Hello, World!'], 'example.txt', {
    type: 'text/plain',
  });
  await record.uploadFiles([firstFileData]);

  expect(record.value.id).toBeDefined();

  const communityId = '24dd3aa0-38b4-415d-b038-cf71aa67e187';
  const request = await record.addToCommunity(communityId);

  expect(request).toBeDefined();
  expect(request).toHaveProperty('links.actions');
  // @ts-expect-error request is unknown type
  expect(request.receiver.community).toBe(communityId);
  // @ts-expect-error request is unknown type
  expect(request.topic.record).toBeDefined();
  // @ts-expect-error request is unknown type
  expect(request.topic.record).toStrictEqual(String(record.value.id));
});

test('create record with files:restricted (metadata public)', async () => {
  const logger = new FifoLogger();
  const zenodo = new Zenodo({
    host: 'sandbox.zenodo.org',
    accessToken: config.accessToken || '',
    logger,
  });

  const recordMetadata: ZenodoMetadata = {
    resource_type: { id: 'dataset' },
    description: 'files-only restricted test',
    title: 'files-only restricted test',
    rights: [{ id: 'cc-by-4.0' }],
    creators: [
      {
        person_or_org: {
          family_name: 'test',
          given_name: 'filesonly',
          type: 'personal',
        },
      },
    ],
  };

  const record = await zenodo.createRecord(recordMetadata, {
    access: { record: 'public', files: 'restricted' },
  });

  expect(record.value.id).toBeDefined();
  expect(record.value.access?.files).toBe('restricted');
}, 15000);

test('create embargoed record via POST', async () => {
  const logger = new FifoLogger();
  const zenodo = new Zenodo({
    host: 'sandbox.zenodo.org',
    accessToken: config.accessToken || '',
    logger,
  });

  const recordMetadata: ZenodoMetadata = {
    resource_type: { id: 'dataset' },
    description: 'embargo test',
    title: 'embargo test',
    rights: [{ id: 'cc-by-4.0' }],
    creators: [
      {
        person_or_org: {
          family_name: 'test',
          given_name: 'embargo',
          type: 'personal',
        },
      },
    ],
  };

  const embargoDate = new Date();
  embargoDate.setFullYear(embargoDate.getFullYear() + 1);

  const record = await zenodo.createRecord(recordMetadata, {
    access: {
      record: 'public',
      files: 'restricted',
      embargo: {
        active: true,
        until: embargoDate.toISOString().slice(0, 10),
        reason: 'testing embargo',
      },
    },
  });

  expect(record.value.id).toBeDefined();
  expect(record.value.access?.files).toBe('restricted');
  expect(record.value.access?.embargo?.active).toBe(true);
}, 15000);

test.todo('publish record', async () => {
  const logger = new FifoLogger();
  const zenodo = new Zenodo({
    host: 'sandbox.zenodo.org',
    accessToken: config.accessToken || '',
    logger,
  });

  const recordMetadata: ZenodoMetadata = {
    resource_type: { id: 'dataset' },
    description: 'test retry logic',
    title: 'test createFiles retry logic',
    rights: [
      {
        id: 'cc-by-4.0',
      },
    ],
    creators: [
      {
        person_or_org: {
          name: 'test',
          family_name: 'test',
          given_name: 'retry',
          type: 'personal',
          identifiers: [{ identifier: 'retry-test', scheme: 'orcid' }],
        },
      },
    ],
  };

  const record = await zenodo.createRecord(recordMetadata);

  expect(record.value.id).toBeDefined();

  const publishedRecord = await record.publish();

  expect(publishedRecord.value.id).toBe(record.value.id);
  expect(publishedRecord.value.status).toBe('published');

  const newVersion = await publishedRecord.newVersion();

  expect(newVersion.value.id).not.toBe(record.value.id);
  expect(newVersion.value.status).toBe('unsubmitted');

  // @ts-expect-error newVersion is unknown type
  const versions = await zenodo.retrieveVersions(newVersion.value.id);

  expect(versions.length).toBeGreaterThan(0);

  const latestVersion = versions.find(
    // @ts-expect-error version is unknown type
    (version) => version.metadata.relations.version[0].is_last === true,
  );

  expect(latestVersion).toBeDefined();
});

test.todo('submit for review', async () => {
  const logger = new FifoLogger();
  const zenodo = new Zenodo({
    host: 'sandbox.zenodo.org',
    accessToken: config.accessToken || '',
    logger,
  });

  const recordMetadata: ZenodoMetadata = {
    resource_type: { id: 'dataset' },
    description: 'test retry logic',
    title: 'test createFiles retry logic',
    rights: [
      {
        id: 'cc-by-4.0',
      },
    ],
    creators: [
      {
        person_or_org: {
          name: 'test',
          family_name: 'test',
          given_name: 'retry',
          type: 'personal',
          identifiers: [{ identifier: 'retry-test', scheme: 'orcid' }],
        },
      },
    ],
  };

  const record = await zenodo.createRecord(recordMetadata);

  expect(record.value.id).toBeDefined();

  await record.submitForReview();
  await zenodo.retrieveRequests();
});

test('a share link opens the draft without signing in', async () => {
  const zenodo = new Zenodo({
    host: 'sandbox.zenodo.org',
    accessToken: config.accessToken || '',
  });
  const record = await zenodo.createRecord({
    resource_type: { id: 'dataset' },
    title: 'test access links',
    creators: [
      {
        person_or_org: {
          family_name: 'test',
          given_name: 'link',
          type: 'personal',
        },
      },
    ],
  });
  const expiresAt = `${new Date().getUTCFullYear() + 1}-12-31`;

  await expect(record.listAccessLinks()).resolves.toStrictEqual([]);

  const link = await record.createAccessLink({
    description: 'Referees',
    expiresAt,
  });

  expect(link.permission).toBe('preview');
  expect(link.description).toBe('Referees');
  expect(link.expires_at).toBe(expiresAt);

  const links = await record.listAccessLinks();

  expect(links).toHaveLength(1);
  expect(links[0]?.id).toBe(link.id);
  expect(links[0]?.token).toBe(link.token);

  const draftUrl = `https://sandbox.zenodo.org/api/records/${record.value.id}/draft`;
  const headers = { 'User-Agent': DEFAULT_USER_AGENT };
  const anonymous = await fetch(draftUrl, { headers });
  const withToken = await fetch(`${draftUrl}?token=${link.token}`, { headers });

  expect(anonymous.status).toBe(404);
  expect(withToken.status).toBe(200);
}, 30000);
