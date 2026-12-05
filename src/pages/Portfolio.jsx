import { WorkspaceProvider } from "@/lib/workspace";
import { IdeProvider } from "@/lib/ide";
import IDEShell from "@/components/ide/IDEShell";
import Editor from "@/components/ide/Editor";

export default function Portfolio() {
  return (
    <WorkspaceProvider>
      <IdeProvider>
        <IDEShell>
          <Editor />
        </IDEShell>
      </IdeProvider>
    </WorkspaceProvider>
  );
}
