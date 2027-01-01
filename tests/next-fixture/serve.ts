// jansky와 같은 버전의 빈 프로젝트에 부품과 값 파일을 복사해 빌드하고 띄운다. 저장소 밖에서 돌려야 이곳의 node_modules를 쓰지 않는다
import { $ } from "bun";
import { tmpdir } from "node:os";

const root = new URL("../../", import.meta.url).pathname;
const dir = `${tmpdir()}/uno-copy-fixture`;
await $`mkdir -p ${dir} && rm -rf ${dir}/app ${dir}/uno ${dir}/.next && mkdir ${dir}/uno`;
await $`cp -R ${root}tests/next-fixture/app ${root}tests/next-fixture/package.json ${dir}/`;
await $`cp -R ${root}uno-design/components ${root}uno-design/tokens/uno.css ${dir}/uno/`;
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };
await $`pnpm install --ignore-workspace --prefer-offline && pnpm exec next build`.cwd(dir).env(env);
await $`pnpm exec next start -p 4402`.cwd(dir).env(env);
