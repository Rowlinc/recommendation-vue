import type { Ref } from 'vue'
import { createElLoading } from '@/components/loading/index.ts'

//基础缓存方法
//dataToCache是缓存对象,一般是从store中拿出来的缓存对象,replace=false表示非强制刷新模式,也就是每次调用方法先从缓存中找数据,有就用缓存,没有就发请求并存缓存中
export function StoreCache(dataCache: Ref<any>, replace = false) {
  //返回要另一个函数(装饰器的工作机制就是这样),假如要调用缓存的方法是a,这里的返回值方法需要包含三个参数:target是a所在的类名,propertyKey是a名字,descriptor 方法的详细信息（包含方法本身）
  // 这里因为前两个参数这个方法用不到所以用_和__标识不用这两个参数
  //decriptor包括方法的详细信息,比如decriptor.value就是这个方法本身
  return (_: any, __: string, descriptor: PropertyDescriptor) => {
    const originalMethod = descriptor.value
    //表示参数有任意个
    descriptor.value = async (...args: any[])=>{
      const val = dataCache.value
      //val存在说明缓存中已经有这个数据了,直接拿出来用就行
      if (!replace && val) {
        //因为缓存数据返回的是Promise包装的,所以为了保持一致性这个也包装成Promise
        return Promise.resolve(dataCache.value)
      }
      //如果缓存中没有的话就执行原方法发请求
      const result = await originalMethod.apply(descriptor, args)
      //请求的结果存到缓存对象中,然后返回缓存对象
      return (dataCache.value = result) && dataCache.value
    }
    //返回修改后的方法描述
    return descriptor
  }
}

//键值对缓存方法,相当于一个临时的数据表,如果每次都是直接拿缓存对象中所有数据就用基础缓存,如果每次是按键拿缓存对象中的某个就用键值对缓存
export function StoreMapCache(dataCache: Ref<Map<any, any>>, indexs?: number[]) {
  return (_: any, __: string, descriptor: PropertyDescriptor) => {
    const originalMethod = descriptor.value
    descriptor.value = async (...args: any[]) => {
      const val = dataCache.value
      let mapKey = args.join('-')
      if (indexs) {
        const temp = []
        for (const index of indexs) {
          temp.push(args[index])
        }
        mapKey = temp.join('-')
      }
      const mapValue = val.get(mapKey)
      // 响应式对象存在，直接返回
      if (mapValue) {
        return Promise.resolve(mapValue)
      }
      // 响应式对象不存在。异步执行目标方法并将结果置于store
      const result = (await originalMethod.apply(descriptor, args)).value
      dataCache.value.set(mapKey, result)
      return dataCache.value.get(mapKey)
    }
    return descriptor
  }
}

// 注入clear函数数组
export function StoreClear(...clears: Function[]) {
  return (_: any, __: string, descriptor: PropertyDescriptor) => {
    const originalMethod = descriptor.value
    descriptor.value = (...args: any[]) => {
      for (const clear of clears) {
        clear()
      }
      return originalMethod.apply(descriptor, args)
    }
    return descriptor
  }
}

//加载缓冲方法
export function ELLoading() {
  return (_: any, __: string, descriptor: PropertyDescriptor) => {
    const originalMethod = descriptor.value
    descriptor.value = async (...args: any[]) => {
      let r
      const loading = createElLoading()
      try {
        r = await originalMethod.apply(descriptor, args)
      } finally {
        loading.close()
      }
      return r
    }
    return descriptor
  }
}
