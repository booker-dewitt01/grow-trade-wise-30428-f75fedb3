const Footer = () => {
  return (
    <footer className="w-full border-t bg-muted py-6 mt-auto">
      <div className="container mx-auto px-4 text-center">
        <p className="text-sm text-muted-foreground">
          © 2025 AgriConnect. All rights reserved Team LLMinati.
          <br />
          For support, contact us at{" "}
          <a 
            href="mailto:devraj.saini.ug23@nsut.ac.in" 
            className="text-primary hover:underline transition-colors"
          >
            devraj.saini.ug23@nsut.ac.in
          </a>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
