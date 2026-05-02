/** @type {import("prettier").Config} */
// prettier 配置文件解析如下：
//   semi: true            // 每行后面加分号
//   singleQuote: false    // 使用双引号（如果为 true 则使用单引号）
//   trailingComma: "all"  // 多行对象、数组等的尾部加逗号
//   printWidth: 100       // 每行最多 100 字符，超出换行
//   tabWidth: 2           // 每个缩进级别使用 2 个空格
//   useTabs: false        // 使用空格代替 Tab
//   endOfLine: "lf"       // 换行符使用 LF
//   bracketSpacing: true  // 花括号内两侧加空格（如 { a: 1 }）
//   arrowParens: "always" // 箭头函数参数总是加括号 ()
// 下面是 prettier 的导出配置对象：

module.exports = {
  semi: true,               // 句末添加分号
  singleQuote: false,       // 使用双引号
  trailingComma: "all",     // 尾随逗号
  printWidth: 100,          // 每行最大长度
  tabWidth: 2,              // 缩进空格数
  useTabs: false,           // 使用空格缩进
  endOfLine: "lf",          // 换行符为 LF
  bracketSpacing: true,     // 花括号内加空格
  arrowParens: "always",    // 箭头函数参数括号
};
