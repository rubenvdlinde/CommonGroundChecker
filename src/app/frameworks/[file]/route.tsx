import { frameworkFile, frameworkFileNames } from "@/lib/declarations/exports";

/** Built once: the files depend only on the framework data. */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams(): Array<{ file: string }> {
  return frameworkFileNames().map((file) => ({ file }));
}

/** /frameworks/<id>.cdx.json and /frameworks/<id>-declarations-template.yml */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const result = frameworkFile(file, new Date().toISOString().slice(0, 10));
  if (!result) return new Response("Not found", { status: 404 });
  return new Response(result.body, { headers: { "Content-Type": result.contentType } });
}
