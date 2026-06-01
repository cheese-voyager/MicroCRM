FROM nginx:alpine

# Copy the static files to Nginx's default HTML directory
COPY . /usr/share/nginx/html

# Replace default nginx configuration to handle SPA routing if necessary
# In our case, hash-based routing is used, so the default config is fine,
# but we expose port 80 as standard.
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
