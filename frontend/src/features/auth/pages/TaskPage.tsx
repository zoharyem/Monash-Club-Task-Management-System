import { KanBanList, KanBanTaskComponent } from "../components/KanBanList";

export function TaskPage() {
    return (
        <div className ="w-full h-full">
            <h1 className="text-3xl font-bold text-center">My Tasks</h1>
            <div className="flex justify-evenly w-full p-4">
                <KanBanList status="todo" />
                <KanBanList status="in-progress" />
                <KanBanList status="done" />
            </div>
        </div>
    )
}