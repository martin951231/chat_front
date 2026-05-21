type TaskStatus = "todo" | "doing" | "done"

type task = {
    id: number,
    title: string,
    status: TaskStatus,
    desc?: string
}

type task_pratial = Partial<task>

const task_pratial_:task_pratial[] = [
    {
        id: 1,
    },
    {
        id: 2,
    },
]

type task_pick = Pick<task, 'id' | 'title'>

const task_pick_:task_pick[] = [
    {
        id: 1,
        title: '娴嬭瘯title'
    }
]

type task_omit = Omit<task, 'id'>

const task_omit_:task_omit[] = [{
    title: '娴嬭瘯title',
    status: 'doing',
}]

const tasklist:task[] = [
    {
        id: 1,
        title: '瀛︿範 TypeScript',
        status: "doing"
    },
    {
        id: 2,
        title: '瀛︿範 react',
        status: "doing"
    },
    {
        id: 3,
        title: '瀛︿範 python',
        status: "doing"
    },
    {
        id: 4,
        title: '瀛︿範 鑻辫',
        status: "done"
    },
]


export default function Demo({}){
    tasklist.find((item)=>item.status === "doing")
    tasklist.filter((item)=>item.status !== "doing")
    const index = tasklist.findIndex((item)=>item.id === 5)
    const ids = [1, 2, 3];
    ids.includes(4)
    tasklist.some((item)=>item.status === "done")
    tasklist.every((item)=>item.status === "done") 
    tasklist.slice(1,3)
    // tasklist.splice(1,2)
    // tasklist.splice(0,4,{
    //     id: 1,
    //     title: "鏂扮殑浠诲姟",
    //     status: "done",
    //   })

    const a = "null" ?? "默认值"
    const b = null ?? "默认值"
    const c = "0" || "默认值"
    const d = 0 || "默认值"

    const value = ("" ?? null) ?? "123";
    
    console.log( d )

    const newTaskList = tasklist.map((item)=>{
        if(item.status === "doing"){
            return {
                ...item,
                status: 123
            }
        }
    })
    return (
        <>
            {/* <div>demo</div> */}
        </>
    )
}
