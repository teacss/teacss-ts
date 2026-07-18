export async function drainTaskQueue(tasks: Promise<unknown>[], aggregateMessage: string): Promise<void> {
  const errors: unknown[] = [];
  while (tasks.length) {
    const batch = [...tasks];
    const settled = await Promise.allSettled(batch);
    // Appends keep the batch as a prefix; overlapping flushes can require identity-counted removal.
    let batchIsPrefix = tasks.length >= batch.length;
    for (let index = 0; batchIsPrefix && index < batch.length; index++) {
      batchIsPrefix = tasks[index] === batch[index];
    }
    if (batchIsPrefix) {
      tasks.copyWithin(0, batch.length);
      tasks.length -= batch.length;
    } else {
      const removals = new Map<Promise<unknown>, number>();
      for (const task of batch) {
        removals.set(task, (removals.get(task) ?? 0) + 1);
      }
      let writeIndex = 0;
      for (const task of tasks) {
        const remaining = removals.get(task);
        if (remaining === undefined) {
          tasks[writeIndex++] = task;
        } else if (remaining === 1) {
          removals.delete(task);
        } else {
          removals.set(task, remaining - 1);
        }
      }
      tasks.length = writeIndex;
    }
    for (const result of settled) if (result.status === "rejected") errors.push(result.reason);
  }
  if (errors.length === 1) throw errors[0];
  if (errors.length > 1) throw new AggregateError(errors, aggregateMessage);
}
