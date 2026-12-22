function sameOriginHandler(request, response, next) {
	const origin = request.get('origin');
	if (origin && (!URL.canParse(origin) || new URL(origin).host !== request.host?.toLowerCase())) {
		response.status(403).json({ status: 'failed', message: 'Not allowed.' });
		return;
	}
	next();
}

export default sameOriginHandler;
