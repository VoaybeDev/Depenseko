import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createContext, SourceTextModule, SyntheticModule } from 'node:vm';
import { compileScript, parse } from 'vue/compiler-sfc';
import { ref, reactive } from 'vue';

async function setupView(name, auth) {
  const source = await readFile(new URL(`../src/views/${name}.vue`, import.meta.url), 'utf8');
  const { descriptor } = parse(source);
  const compiled = compileScript(descriptor, { id: name });
  const events = [];
  const routes = [];
  const context = createContext({ console });
  const modules = {
    vue: { ref, reactive },
    'vue-router': { useRouter: () => ({ push: route => routes.push(route) }) },
    '../services/AuthService': { default: auth },
  };
  const module = new SourceTextModule(compiled.content, { context });
  await module.link(async name => {
    const values = modules[name];
    const dependency = new SyntheticModule(Object.keys(values), function () {
      for (const [key, value] of Object.entries(values)) this.setExport(key, value);
    }, { context });
    await dependency.link(() => {});
    return dependency;
  });
  await module.evaluate();
  const view = module.namespace.default.setup({}, {
    expose() {}, emit: (...args) => events.push(args),
  });
  return { view, events, routes };
}

test('login form submits credentials and notifies its parent', async () => {
  const credentials = [];
  const { view, routes, events } = await setupView('LoginView', {
    login: async (...args) => credentials.push(args),
  });
  view.username.value = 'alice';
  view.password.value = 'test-password';
  await view.login();
  assert.deepEqual(credentials, [['alice', 'test-password']]);
  assert.deepEqual(routes, ['/dashboard']);
  assert.equal(events[0][0], 'notify');
  assert.equal(events[0][2], 'success');
  assert.equal(view.isLoading.value, false);
});

test('registration form opens the dashboard for the newly authenticated account', async () => {
  const credentials = [];
  const { view, routes, events } = await setupView('RegisterView', {
    register: async (...args) => credentials.push(args),
  });
  view.username.value = 'alice';
  view.password.value = 'test-password';
  view.confirmPassword.value = 'test-password';
  view.termsAccepted.value = true;
  await view.register();
  assert.deepEqual(credentials, [['alice', 'test-password']]);
  assert.deepEqual(routes, ['/dashboard']);
  assert.equal(events[0][0], 'notify');
  assert.equal(events[0][2], 'success');
  assert.equal(view.isLoading.value, false);
});
