import {defineConfig} from 'astro/config';

// Markdown comments are editorial notes. Remove them before writing page HTML.
function omitComments() {
  return function clean(node) {
    if (node.type === 'html') node.value = node.value.replace(/<!--[\s\S]*?-->/g,'');
    node.children?.forEach(clean);
  };
}

export default defineConfig({
  output:'static', trailingSlash:'always',
  build:{inlineStylesheets:'always'},
  markdown:{smartypants:false,remarkPlugins:[omitComments]},
  devToolbar:{enabled:false}
});
