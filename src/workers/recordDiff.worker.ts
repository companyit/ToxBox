import { compareRecords, findCommonRecordFields, RecordDiffFailure, type RecordDiffReply, type RecordDiffRequest } from '../utils/recordDiff'

self.onmessage = ({ data }: MessageEvent<RecordDiffRequest>) => {
  let reply: RecordDiffReply
  try {
    reply = data.action === 'fields'
      ? { ok: true, fields: findCommonRecordFields(data) }
      : { ok: true, result: compareRecords(data) }
  } catch (error) {
    reply = { ok: false, error: error instanceof RecordDiffFailure ? error.detail : { code: 'failed' } }
  }
  self.postMessage(reply)
}
