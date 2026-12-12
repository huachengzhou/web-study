



# 初步使用

## 创建 项目  

### npx create-react-app t1x

> 注意这个命令会用react最新版
  

```shell
Windows PowerShell
版权所有 (C) Microsoft Corporation。保留所有权利。

尝试新的跨平台 PowerShell https://aka.ms/pscore6

PS E:\NodejsProject\react_study> npx create-react-app t1x
Need to install the following packages:
create-react-app@5.1.0
Ok to proceed? (y) y
npm WARN deprecated inflight@1.0.6: This module is not supported, and leaks memory. Do not use it. Check out lru-cache if you want a good and tested way to coalesce async requests by a key value, which is much more comprehensive and powerful.
npm WARN deprecated fstream-ignore@1.0.5: This package is no longer supported.
npm WARN deprecated glob@7.2.3: Glob versions prior to v9 are no longer supported
npm WARN deprecated rimraf@2.7.1: Rimraf versions prior to v4 are no longer supported
npm WARN deprecated uid-number@0.0.6: This package is no longer supported.
npm WARN deprecated fstream@1.0.12: This package is no longer supported.
npm WARN deprecated tar@2.2.2: This version of tar is no longer supported, and will not receive security updates. Please upgrade asap.
create-react-app is deprecated.

You can find a list of up-to-date React frameworks on react.dev
For more info see:https://react.dev/link/cra

This error message will only be shown once per install.

Creating a new React app in E:\NodejsProject\react_study\t1x.

Installing packages. This might take a couple of minutes.
Installing react, react-dom, and react-scripts with cra-template...


added 1290 packages in 3m

275 packages are looking for funding
  run `npm fund` for details


Installing template dependencies using npm...

added 17 packages, removed 1 package, and changed 1 package in 14s

275 packages are looking for funding
  run `npm fund` for details
Removing template package using npm...


removed 1 package in 5s

275 packages are looking for funding
  run `npm fund` for details

Success! Created t1x at E:\NodejsProject\react_study\t1x
Inside that directory, you can run several commands:

  npm start
    Starts the development server.

  npm run build
    Bundles the app into static files for production.

  npm test
    Starts the test runner.

  npm run eject
    Removes this tool and copies build dependencies, configuration files
We suggest that you begin by typing:

```


### 执行
 + cd t1x
 + npm start

 ```shell

  cd t1x
  npm start

Happy hacking!
PS E:\NodejsProject\react_study> cd t1x
Unknown command: "sart"

Did you mean this?
    npm start # Start a package

To see a list of supported npm commands, run:
  npm help
PS E:\NodejsProject\react_study\t1x> npm start

> t1x@0.1.0 start
> react-scripts start

(node:22672) [DEP_WEBPACK_DEV_SERVER_ON_AFTER_SETUP_MIDDLEWARE] DeprecationWarning: 'onAfterSetupMiddleware' option is deprecated. Please use the 'setupMiddlewares' option.
(Use `node --trace-deprecation ...` to show where the warning was created)
(node:22672) [DEP_WEBPACK_DEV_SERVER_ON_BEFORE_SETUP_MIDDLEWARE] DeprecationWarning: 'onBeforeSetupMiddleware' option is deprecated. Please use the 'setupMiddlewares' option.
Starting the development server...
Compiled successfully!

You can now view t1x in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.48.1:3000

Note that the development build is not optimized.
To create a production build, use npm run build.

webpack compiled successfully

 ```

