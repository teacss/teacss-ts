export async function drainTaskQueue(tasks: Promise<unknown>[], aggregateMessage: string): Promise<void> {
  const errors: unknown[] = [];
  while (tasks.length) {
    const batch = [...tasks];
    const settled = await Promise.allSettled(batch);
    for (const task of batch) {
      const index = tasks.indexOf(task);
      if (index >= 0) tasks.splice(index, 1);
    }
    for (const result of settled) if (result.status === "rejected") errors.push(result.reason);
  }
  if (errors.length === 1) throw errors[0];
  if (errors.length > 1) throw new AggregateError(errors, aggregateMessage);
}
