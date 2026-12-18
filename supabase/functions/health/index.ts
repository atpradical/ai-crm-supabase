Deno.serve((): Response => {
    return Response.json({ status: "ok" });
});
