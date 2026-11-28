import type { DemoManagedService } from "../../../entities/app/demo";
import { Button, TextField } from "../../../shared/ui/controls";
import { Octicon } from "../../../shared/ui/icons";
import { CodeLines } from "./CodeLines";
import { Card, CardTitle, Help, StateBanner } from "./styles";
import type { SetState } from "./types";

type ShellTabProps = {
  service: DemoManagedService;
  canManage: boolean;
  expired: boolean;
  shellExpired: boolean;
  shellActive: boolean;
  expiresAt: number | undefined;
  clock: number;
  shellInput: string;
  setShellInput: SetState<string>;
  openShell: () => void;
  update: (patch: Partial<DemoManagedService>) => DemoManagedService | undefined;
};

export function ShellTab({
  service,
  canManage,
  expired,
  shellExpired,
  shellActive,
  expiresAt,
  clock,
  shellInput,
  setShellInput,
  openShell,
  update,
}: ShellTabProps) {
  return (
    <>
      <StateBanner
        tone={shellExpired ? "neutral" : "warning"}
        icon={<Octicon name={shellExpired ? "terminal" : "eye"} size={20} />}
        title={shellExpired ? "셸 세션이 끝났습니다" : "셸 안에서는 비밀 변수 값이 보입니다"}
        description={shellExpired
          ? "1시간이 지나 연결을 닫았습니다. 셸에서 바꾼 파일은 다시 시작하면 사라집니다."
          : "화면을 공유할 때 조심하세요. 세션은 1시간 뒤 끝납니다."}
        action={shellExpired && canManage && !expired && service.status !== "정지"
          ? <Button variant="secondary" icon={<Octicon name="terminal" size={16} />} onClick={openShell}>다시 열기</Button>
          : undefined}
      />
      <Card>
        <CardTitle>
          <Octicon name="terminal" size={16} />
          {service.environment} · {service.name} ·{" "}
          {shellActive ? `남은 시간 ${Math.ceil(((expiresAt ?? clock) - Math.max(clock, Date.now())) / 60_000)}분` : "셸이 닫혀 있습니다"}
        </CardTitle>
        <CodeLines lines={shellActive ? [...service.shellLines.slice(0, -1), `${service.shellLines.at(-1) ?? "$"} ${shellInput}`.trimEnd()] : []} />
        {shellActive && canManage && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const command = shellInput.trim();
              if (!command) return;
              const echo = /^echo \$([A-Za-z_][A-Za-z0-9_]*)$/.exec(command);
              const output = command === "node -v" ? "v20.11.1"
                : command === "ls" ? "dist  node_modules  package.json  src"
                : echo ? (service.variables.find(variable => variable.key === echo[1])?.value ?? "")
                : "미리보기에서는 이 명령을 실행할 수 없습니다.";
              const shellLines = [...service.shellLines.slice(0, -1), `$ ${command}`, output, "$"];
              if (update({ shellLines })) setShellInput("");
            }}
          >
            <TextField
              label="명령"
              value={shellInput}
              onChange={(event) => setShellInput(event.currentTarget.value)}
              placeholder="터미널에 명령 입력"
            />
          </form>
        )}
        <Help>
          잠든 서비스는 셸을 열면 깨어납니다. 다시 시작하면 셸에서 바꾼 파일은
          사라집니다.
        </Help>
      </Card>
    </>
  );
}
