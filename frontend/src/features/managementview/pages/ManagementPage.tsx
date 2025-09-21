import { Tabs } from "@/shared/components/Tab"

export function ManagementPage() {

    return (
        <div>
            <Tabs tabs = {[
                {
                    id: "clubs",
                    title: "clubs",
                    content: <div>
                                <p>club management section</p>
                             </div>
                }, {
                    id: "projects",
                    title: "projects",
                    content: <div>
                                <p>project management section</p>
                             </div>
                }

            ]}>

            </Tabs>
        </div>
    )
}