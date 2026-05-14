import { open as openDialog, save as saveDialog } from "@tauri-apps/plugin-dialog";
import { readTextFile, writeTextFile } from "@tauri-apps/plugin-fs";
import type { SimProject } from "../models/types";

const FILE_FILTER = [{ name: "NS-3 Project", extensions: ["ns3proj", "json"] }];

export async function openProjectFile(): Promise<
  { path: string; project: SimProject } | null
> {
  const selected = await openDialog({
    multiple: false,
    directory: false,
    filters: FILE_FILTER,
  });
  if (!selected || Array.isArray(selected)) return null;
  const text = await readTextFile(selected);
  const project = JSON.parse(text) as SimProject;
  return { path: selected, project };
}

export async function saveProjectFile(
  project: SimProject,
  knownPath: string | null
): Promise<string | null> {
  let path = knownPath;
  if (!path) {
    const chosen = await saveDialog({
      defaultPath: `${project.name || "untitled"}.ns3proj`,
      filters: FILE_FILTER,
    });
    if (!chosen) return null;
    path = chosen;
  }
  const payload = JSON.stringify(project, null, 2);
  await writeTextFile(path, payload);
  return path;
}

export async function saveProjectAs(
  project: SimProject
): Promise<string | null> {
  return saveProjectFile(project, null);
}
