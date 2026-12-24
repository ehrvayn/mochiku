import { randomUUID } from "expo-crypto";
import Storage from "expo-sqlite/kv-store";
import { File, Paths } from "expo-file-system";

const CLIENT_ID_KEY = "client_id";

export function getClientId(): string {
  const existing = Storage.getItemSync(CLIENT_ID_KEY);
  if (existing) return existing;

  const id = randomUUID();
  Storage.setItemSync(CLIENT_ID_KEY, id);
  return id;
}

export function savePhotoPermanently(tempUri: string): string {
  const source = new File(tempUri);
  const destination = new File(Paths.document, `${randomUUID()}.jpg`);
  source.copy(destination);
  return destination.uri;
}
