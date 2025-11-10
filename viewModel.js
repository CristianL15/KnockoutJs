function MoviesModel() {
  var self = this;

  self.movies = ko.observableArray([]);
  self.genreToShow = ko.observable("all");
  self.displayAdvancedOptions = ko.observable(false);
  self.isLoading = ko.observable(false);
  self.hasError = ko.observable(false);
  self.errorMessage = ko.observable("");

  self.totalMovies = ko.pureComputed(function () {
    return self.movies().length;
  });

  self.visibleMoviesCount = ko.pureComputed(function () {
    return self.moviesToShow().length;
  });

  self.loadMovies = function () {
    self.isLoading(true);
    self.hasError(false);
    self.errorMessage("");

    fetch("data/movies.json")
      .then(function (response) {
        if (!response.ok) {
          throw new Error(
            "Error en la respuesta del servidor: " + response.status
          );
        }
        return response.json();
      })
      .then(function (data) {
        var movieObjects = data.movies.map(function (movieData) {
          return new Movie(movieData.title, movieData.genre);
        });
        self.movies(movieObjects);
        self.isLoading(false);
        console.log("Películas cargadas correctamente desde el servidor");
      })
      .catch(function (error) {
        self.hasError(true);
        self.errorMessage("Error cargando las películas: " + error.message);
        self.isLoading(false);
        console.error("Error loading movies:", error);

        self.loadSampleData();
      });
  };

  self.addMovie = function (genre) {
    var newMovie = new Movie("Nueva película", genre);
    newMovie.isEditing(true);
    self.movies.push(newMovie);
  };

  self.removeMovie = function (movie) {
    self.movies.remove(movie);
  };

  self.moviesToShow = ko.pureComputed(function () {
    var desiredGenre = self.genreToShow();
    if (desiredGenre === "all") return self.movies();

    return ko.utils.arrayFilter(self.movies(), function (movie) {
      return movie.genre === desiredGenre;
    });
  });

  self.showMovieElement = function (elem) {
    if (elem.nodeType === 1) {
      elem.style.display = "none";
      setTimeout(function () {
        elem.style.display = "";
        elem.style.opacity = 0;
        var fadeIn = function () {
          var opacity = parseFloat(elem.style.opacity) || 0;
          if (opacity < 1) {
            elem.style.opacity = opacity + 0.1;
            setTimeout(fadeIn, 50);
          }
        };
        fadeIn();
      }, 10);
    }
  };

  self.hideMovieElement = function (elem) {
    if (elem.nodeType === 1) {
      var fadeOut = function () {
        var opacity = parseFloat(elem.style.opacity) || 1;
        if (opacity > 0) {
          elem.style.opacity = opacity - 0.1;
          setTimeout(fadeOut, 50);
        } else {
          elem.parentNode.removeChild(elem);
        }
      };
      fadeOut();
    }
  };
}

ko.bindingHandlers.hasFocus = {
  update: function (element, valueAccessor) {
    var value = ko.unwrap(valueAccessor());
    if (value) {
      setTimeout(function () {
        element.focus();
        element.select();
      }, 0);
    }
  },
};
