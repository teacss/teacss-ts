/** Read a record entry without exposing inherited Object prototype members. */
export function getOwn<ObjectType extends object, Key extends keyof ObjectType>(record: ObjectType | null | undefined, key: Key): ObjectType[Key] | undefined {
  if (record == null || !Object.hasOwn(record, key)) return undefined;
  return record[key];
}
