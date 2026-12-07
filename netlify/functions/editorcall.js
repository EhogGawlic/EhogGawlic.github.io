export default async (req) => {
    if (req.method !== "POST") {
        return new Response("Method Not Allowed", { status: 405 })
    }

    const { files, message } = await req.json()

    const token = process.env.GITHUB_TOKEN
    const owner = "EhogGawlic"
    const repo = "EhogGawlic.github.io"
    const branch = "master"
    const baseUrl = `https://github.com/repos/${owner}/${repo}`

    const headers = {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github.v3+json",
        "Content-Type": "application/json",
    }

    try {
        const refRes = await fetch(`${baseUrl}/git/ref/heads/${branch}`, { headers })
        const refData = await refRes.json()
        const latestCommitSha = refData.object.sha

        const commitRes = await fetch(`${baseUrl}/git/commits/${latestCommitSha}`, { headers })
        const commitData = await commitRes.json()
        const baseTreeSha = commitData.tree.sha

        const treeItems = files.map((file) => ({
            path: file.path,
            mode: "100644",
            type: "blob",
            ...(file.delete ? { sha: null } : { content: file.content }),
        }))

        const treeRes = await fetch(`${baseUrl}/git/trees`, {
            method: "POST",
            headers,
            body: JSON.stringify({
                base_tree: baseTreeSha,
                tree: treeItems,
            }),
        })
        const treeData = await treeRes.json()

        const newCommitRes = await fetch(`${baseUrl}/git/commits`, {
            method: "POST",
            headers,
            body: JSON.stringify({
                message: message || "Batch update via Netlify Function",
                tree: treeData.sha,
                parents: [latestCommitSha],
            }),
        })
        const newCommitData = await newCommitRes.json()

        const updateRefRes = await fetch(`${baseUrl}/git/refs/heads/${branch}`, {
            method: "PATCH",
            headers,
            body: JSON.stringify({
                sha: newCommitData.sha,
            }),
        })

        if (!updateRefRes.ok) {
            throw new Error(`Failed to update branch ref: ${updateRefRes.status}`)
        }

        return new Response(
            JSON.stringify({ success: true, commitSha: newCommitData.sha }),
            { status: 200 }
        )
    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), { status: 500 })
    }
}