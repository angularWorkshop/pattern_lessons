import { HttpError, NetworkError, type ExerciseResult, type Receipt, type SendResult } from './http';
import { withIdempotency } from './idempotency';

// The platform's results endpoint, in memory. It handles every request
// through withIdempotency, so a repeated key does not save a second result.
export function createResultsServer() {
  const saved: Receipt[] = [];
  const statuses: number[] = [];
  let lostResponses = 0;

  const save = withIdempotency(async (body: ExerciseResult): Promise<Receipt> => {
    const receipt = { resultId: `result-${saved.length + 1}`, ...body };
    saved.push(receipt);
    return receipt;
  });

  const send: SendResult = async (request) => {
    const status = statuses.shift();
    if (status !== undefined) throw new HttpError(status);
    let receipt: Receipt;
    try {
      receipt = await save(request.headers['Idempotency-Key'], request.body);
    } catch {
      throw new HttpError(422);
    }
    if (lostResponses > 0) {
      lostResponses -= 1;
      throw new NetworkError();
    }
    return receipt;
  };

  return {
    send,
    saved,
    // The next requests are refused with these statuses before any work is done.
    failNext(...codes: number[]) {
      statuses.push(...codes);
    },
    // The next requests are handled and saved, but the answer never reaches the client.
    loseNextResponses(count: number) {
      lostResponses = count;
    },
  };
}
