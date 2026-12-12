

# 字段

+ 增加字段

```cmd
npx ts-node .\addField.ts
```


+ 合并字段
```cmd
npx ts-node .\mergeField.ts
```

+ 选取字段
```cmd
npx ts-node .\selectField.ts
```

+ 删除字段
```cmd
npx ts-node .\deleteField.ts
```

+ 接口选取字段
```cmd
npx ts-node .\InterfaceField.ts
```


# Pick 和 Omit

## 核心概念

+ Pick：从现有类型中挑选出特定的属性，创建一个只包含这些属性的新类型。
+ Omit：从现有类型中排除指定的属性，创建一个不包含这些属性的新类型。

### Pick 示例：

```typescript
interface Person {
  name: string;
  age: number;
  email: string;
}

type PersonName = Pick<Person, 'name'>; // 创建一个只包含name属性的类型

const getNames = (person: PersonName) => {
  return person.name;
};
```

### Omit 示例：

```typescript
interface Person {
  name: string;
  age: number;
  email: string;
}

type PersonWithoutAge = Omit<Person, 'age'>; // 创建一个不包含age属性的类型

const getPersonDetails = ({ name, email }: PersonWithoutAge) => {
  return `${name}, ${email}`;
};
```


### 接口的扩展和重构

+ 使用Pick和Omit进行重构：

```typescript
interface UserV1 {
  name: string;
  age: number;
  email: string;
  address: string;
}

// 假设我们需要创建一个新的接口UserV2，它不包含address属性
interface UserV2 extends Omit<UserV1, 'address'> {
  phone: string;
}

const migrateUserV1toV2 = (userV1: UserV1): UserV2 => {
  return {
    ...userV1,
    phone: "123-456-7890" // 假设这是新添加的电话号码
  };
};

```

+ 使用Pick进行函数重构

```typescript
function sendWelcomeEmail(user: User) {
  // 发送欢迎邮件的逻辑
}

// 假设我们只需要名字和邮箱来发送邮件
type SendWelcomeEmailParams = Pick<User, 'name' | 'email'>;

// 重构函数以使用新的参数类型
function sendWelcomeEmailRefactored(user: SendWelcomeEmailParams) {
  sendWelcomeEmail(user as User); // 由于SendWelcomeEmailParams是User的子集，这是安全的
}

const user: User = {
  name: "Jane Doe",
  age: 25,
  email: "jane.doe@example.com",
  address: "123 Main St"
};

sendWelcomeEmailRefactored(user); // 现在只需要提供name和email

```