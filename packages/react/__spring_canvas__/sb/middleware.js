// Preview-only: the Storybook manager embeds iframe.html, which Spring's proxy
// refuses to frame; open a populated story's canvas directly at "/".
export default function middleware(router) {
  router.use((req, res, next) => {
    const url = req.url || '';
    const isRoot = url === '/' || url.startsWith('/?');
    if (req.method === 'GET' && isRoot) {
      res.statusCode = 302;
      res.setHeader(
        'Location',
        '/iframe.html?id=components-datatable-pagination--default&viewMode=story'
      );
      res.end();
      return;
    }
    next();
  });
}
