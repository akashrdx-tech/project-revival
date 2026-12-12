import { describe, expect, it } from "vitest";
import { drivePreviewUrl, extractDriveFileId } from "@/lib/drive";

const ID = "1B59F7OI5Es-2EIrqUOQMNIIOLvuI7Iht";

describe("extractDriveFileId", () => {
  it("reads the id from a /file/d/ link", () => {
    expect(extractDriveFileId(`https://drive.google.com/file/d/${ID}/view?usp=drivesdk`)).toBe(ID);
  });
  it("reads the id from an open?id= link", () => {
    expect(extractDriveFileId(`https://drive.google.com/open?id=${ID}`)).toBe(ID);
  });
  it("rejects links that are not Google Drive file links", () => {
    expect(extractDriveFileId("https://example.com/file/d/" + ID)).toBeNull();
    expect(extractDriveFileId("https://drive.google.com/drive/my-drive")).toBeNull();
    expect(extractDriveFileId("not a link")).toBeNull();
  });
  it("builds the embedded preview address", () => {
    expect(drivePreviewUrl(ID)).toBe(`https://drive.google.com/file/d/${ID}/preview`);
  });
});
